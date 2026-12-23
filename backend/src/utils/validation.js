export const SLOT_LABELS = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];
export const localToday = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export function validateReading({ date, slot, value }, now = new Date()) {
  if (value === '' || value === null || value === undefined) return 'Please enter a glucose value.';
  if (!Number.isInteger(Number(value)) || Number(value) < 40 || Number(value) > 600) return 'Value must be between 40 and 600 mg/dl.';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  const parsed = match && new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const isCalendarDate = parsed && parsed.getFullYear() === Number(match[1]) && parsed.getMonth() === Number(match[2]) - 1 && parsed.getDate() === Number(match[3]);
  if (!isCalendarDate || date > localToday(now)) return date > localToday(now) ? 'Date cannot be in the future.' : 'Please enter a valid date.';
  if (!SLOT_LABELS.includes(slot)) return 'Please select a valid time slot.';
  return null;
}
export function reportRanges(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Please select a valid date.');
  const [year, month, day] = date.split('-').map(Number);
  const fmt = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const monthStart = fmt(year, month, 1);
  const prevLast = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  return { daily: [date, date], monthToDate: [monthStart, date], monthly: [fmt(prevYear, prevMonth, 1), fmt(prevYear, prevMonth, prevLast)] };
}
export function summarizeReadings(readings, label, [startDate, endDate]) {
  const values = readings.map(r => Number(r.value));
  return { label, startDate, endDate, count: values.length, highest: values.length ? Math.max(...values) : null, lowest: values.length ? Math.min(...values) : null, average: values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10 : null, readings };
}
