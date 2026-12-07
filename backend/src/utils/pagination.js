/**
 * Pagination calculation helper
 */
export const getPaginationParams = (query, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.max(1, Math.min(maxLimit, parseInt(query.limit, 10) || defaultLimit))
  const skip = (page - 1) * limit

  return { page, limit, skip }
}

export const buildPaginationMeta = (totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit) || 1
  return {
    currentPage: page,
    limit,
    totalItems,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  }
}
