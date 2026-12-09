export const VALID_STATUSES = ['Applied', 'Interview', 'Offered', 'Placed'];

export class QueryValidationError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
  }
}

export function buildStudentQuery(query = {}) {
  const filter = {};
  const rawSearch = query.q ?? query.search;

  if (rawSearch && rawSearch.trim()) {
    filter.search = rawSearch.trim();
  }

  if (query.status && query.status !== 'All statuses') {
    if (!VALID_STATUSES.includes(query.status)) {
      throw new QueryValidationError('Invalid status filter.');
    }
    filter.status = query.status;
  }

  let page = 1;
  if (query.page !== undefined && query.page !== '') {
    page = Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      throw new QueryValidationError('Invalid page parameter.');
    }
  }

  let pageSize = 10;
  const rawLimit = query.limit ?? query.pageSize;
  if (rawLimit !== undefined && rawLimit !== '') {
    pageSize = Number(rawLimit);
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new QueryValidationError('Invalid limit parameter.');
    }
  }

  return { filter, page, pageSize };
}

export function toMongooseFilter(filter = {}) {
  const mongoFilter = {};

  if (filter.status) {
    mongoFilter.status = filter.status;
  }

  if (filter.search) {
    const escaped = filter.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    mongoFilter.$or = [{ name: regex }, { email: regex }];
  }

  return mongoFilter;
}
