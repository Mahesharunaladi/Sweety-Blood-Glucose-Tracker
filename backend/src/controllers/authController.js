import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
const tokenFor = user => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'development-only-change-this-secret', { expiresIn: '7d' });
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const role = req.body.role === 'doctor' ? 'doctor' : 'patient';
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ error: 'Name, email, and password are required.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    const { rows } = await pool.query('INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role', [name.trim(), email.trim().toLowerCase(), await bcrypt.hash(password, 10), role]);
    return res.status(201).json({ user: rows[0], token: tokenFor(rows[0]) });
  } catch (error) { if (error.code === '23505') return res.status(409).json({ error: 'An account with this email already exists.' }); next(error); }
}
export async function login(req, res, next) {
  try {
    const { rows } = await pool.query('SELECT id,name,email,role,password_hash FROM users WHERE email=$1', [(req.body.email || '').trim().toLowerCase()]);
    if (!rows[0] || !(await bcrypt.compare(req.body.password || '', rows[0].password_hash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
    const { password_hash, ...user } = rows[0];
    return res.json({ user, token: tokenFor(user) });
  } catch (error) { next(error); }
}
