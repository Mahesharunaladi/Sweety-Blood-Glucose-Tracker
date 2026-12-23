export function paginationOptions({ page, limit } = {}) {
  const parse = (value, fallback) => {
    if (value === undefined) return fallback;
    const text = String(value);
    if (!/^\d+$/.test(text)) return fallback;
    const parsed = Number(text);
    return Number.isSafeInteger(parsed) ? parsed : fallback;
  };
  const limitValue = parse(limit, 20);
  const pageValue = parse(page, 1);
  return {
    page: Math.max(1, pageValue),
    limit: Math.min(100, Math.max(1, limitValue))
  };
}
