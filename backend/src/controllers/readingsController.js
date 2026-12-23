import { pool } from '../config/db.js';
import { SLOT_LABELS, validateReading } from '../utils/validation.js';
import { invalidateUserReports } from '../config/redis.js';
import { paginationOptions } from '../utils/pagination.js';
const projection = 'id, reading_date AS date, slot, value_mg_dl AS value, created_at, updated_at';
export async function listReadings(req, res, next) {
  try {
    const { date, page, limit } = req.query;
    const params = [req.user.id];
    let where = 'user_id=$1';
    if (date) { params.push(date); where += ` AND reading_date=$${params.length}::date`; }
    if (page === undefined && limit === undefined) {
      const { rows } = await pool.query(`SELECT ${projection} FROM readings WHERE ${where} ORDER BY reading_date DESC,slot ASC`, params);
      return res.json(rows);
    }
    const { page: safePage, limit: safeLimit } = paginationOptions({ page, limit });
    const count = await pool.query(`SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`, params);
    const { rows } = await pool.query(`SELECT ${projection} FROM readings WHERE ${where} ORDER BY reading_date DESC,slot ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [...params, safeLimit, (safePage - 1) * safeLimit]);
    return res.json({ data: rows, pagination: { page: safePage, limit: safeLimit, total: count.rows[0].total, totalPages: Math.ceil(count.rows[0].total / safeLimit) } });
  } catch (error) { next(error); }
}
async function save(req, res, next, updating = false) {
  const { date, slot, value } = req.body;
  const validation = validateReading(req.body);
  if (validation) return res.status(400).json({ error: validation });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (updating) {
      const own = await client.query('SELECT id FROM readings WHERE id=$1 AND user_id=$2 FOR UPDATE', [req.params.id, req.user.id]);
      if (!own.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Reading not found.' }); }
    }
    if (!updating) {
      const count = await client.query('SELECT COUNT(*)::int AS count FROM readings WHERE user_id=$1 AND reading_date=$2', [req.user.id, date]);
      if (count.rows[0].count >= SLOT_LABELS.length) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'You can add only 4 readings per day.' }); }
    }
    const exists = await client.query('SELECT id FROM readings WHERE user_id=$1 AND reading_date=$2 AND slot=$3 AND ($4::int IS NULL OR id<>$4)', [req.user.id, date, slot, updating ? req.params.id : null]);
    if (exists.rowCount) { await client.query('ROLLBACK'); return res.status(409).json({ error: `You already have an ${slot} reading for this date.` }); }
    const sql = updating
      ? `UPDATE readings SET reading_date=$1,slot=$2,value_mg_dl=$3,updated_at=NOW() WHERE id=$4 AND user_id=$5 RETURNING ${projection}`
      : `INSERT INTO readings(reading_date,slot,value_mg_dl,user_id) VALUES($1,$2,$3,$4) RETURNING ${projection}`;
    const params = updating ? [date, slot, Number(value), req.params.id, req.user.id] : [date, slot, Number(value), req.user.id];
    const { rows } = await client.query(sql, params);
    await client.query('COMMIT');
    await invalidateUserReports(req.user.id);
    return res.status(updating ? 200 : 201).json(rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: `You already have an ${slot} reading for this date.` });
    next(error);
  } finally { client.release(); }
}
export const createReading = (req, res, next) => save(req, res, next);
export const updateReading = (req, res, next) => save(req, res, next, true);
export async function deleteReading(req, res, next) {
  try { const result = await pool.query('DELETE FROM readings WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]); if (!result.rowCount) return res.status(404).json({ error: 'Reading not found.' }); await invalidateUserReports(req.user.id); return res.status(204).end(); }
  catch (error) { next(error); }
}
