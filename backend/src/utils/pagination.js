export const NIL_UUID = '00000000-0000-0000-0000-000000000000';

/**
 * Parses `limit` / `offset` query params into a consistent shape.
 * `offset` is treated as a 0-based PAGE INDEX (matching the client DataTable),
 * while `dbOffset` is the actual row offset to pass to Sequelize.
 */
export const parsePagination = (query = {}, { defaultLimit = 10, maxLimit = 100 } = {}) => {
  const limit = Math.max(1, Math.min(maxLimit, parseInt(query.limit, 10) || defaultLimit));
  const page = Math.max(0, parseInt(query.offset, 10) || 0);
  return { limit, page, dbOffset: page * limit };
};

export const buildPaginatedResult = (rows, count, { limit, page }) => ({
  items: rows,
  totalCount: count,
  limit,
  offset: page,
});

/** Guards against passing an empty array to `Op.in`, which some queries mishandle. */
export const idsOrNone = (ids) => (ids && ids.length ? ids : [NIL_UUID]);
