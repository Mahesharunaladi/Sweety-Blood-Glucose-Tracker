import { pool } from '../config/db.js';
import { reportRanges, summarizeReadings } from '../utils/validation.js';
export async function getReports(req, res, next) {
  try {
    const ranges = reportRanges(req.query.date);
    const { rows } = await pool.query('SELECT reading_date AS date,slot,value_mg_dl AS value FROM readings WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3 ORDER BY reading_date,slot', [req.user.id, ranges.monthly[0], ranges.daily[1]]);
    const rangeReadings = ([start, end]) => rows.filter(row => String(row.date).slice(0, 10) >= start && String(row.date).slice(0, 10) <= end);
    const daily = summarizeReadings(rangeReadings(ranges.daily), 'Daily', ranges.daily);
    const monthToDate = summarizeReadings(rangeReadings(ranges.monthToDate), 'Month-to-Date', ranges.monthToDate);
    const monthly = summarizeReadings(rangeReadings(ranges.monthly), 'Monthly', ranges.monthly);
    const trend = readings => Object.values(readings.reduce((groups, row) => {
      const date = String(row.date).slice(0, 10);
      (groups[date] ||= { date, total: 0, count: 0 }).total += Number(row.value);
      groups[date].count += 1;
      return groups;
    }, {})).map(point => ({ date: point.date, average: Math.round(point.total / point.count * 10) / 10 }));
    monthToDate.trend = trend(monthToDate.readings);
    monthly.trend = trend(monthly.readings);
    return res.json({ daily, monthToDate, monthly });
  } catch (error) { if (error.message === 'Please select a valid date.') return res.status(400).json({ error: error.message }); next(error); }
}
