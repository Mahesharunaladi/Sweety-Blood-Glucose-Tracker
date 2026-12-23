export function paginationOptions({ page, limit } = {}) {
  const pageValue = page === undefined ? 1 : Number.parseInt(page, 10);
  const limitValue = limit === undefined ? 20 : Number.parseInt(limit, 10);
  return {
    page: Number.isInteger(pageValue) ? Math.max(1, pageValue) : 1,
    limit: Number.isInteger(limitValue) ? Math.min(100, Math.max(1, limitValue)) : 20
  };
}
