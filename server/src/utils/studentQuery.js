const placementStatuses = ["Applied", "Interview", "Offered", "Placed"];
const allowedParameters = new Set(["q", "search", "status", "page", "limit", "pageSize"]);

function invalidQuery(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function readPositiveInteger(value, name, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw invalidQuery(`${name} must be a positive integer`);
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number > maximum) {
    throw invalidQuery(`${name} must be between 1 and ${maximum}`);
  }

  return number;
}

export function buildStudentQuery(query) {
  for (const key of Object.keys(query)) {
    if (!allowedParameters.has(key)) {
      throw invalidQuery(`Unsupported query parameter: ${key}`);
    }
    if (Array.isArray(query[key]) || typeof query[key] !== "string") {
      throw invalidQuery(`${key} must be provided once as a string`);
    }
  }

  const search = query.q ?? query.search;
  if (query.q !== undefined && query.search !== undefined) {
    throw invalidQuery("Use either q or search, not both");
  }
  if (search !== undefined && search.length > 100) {
    throw invalidQuery("Search text must be 100 characters or fewer");
  }
  if (query.status !== undefined && !placementStatuses.includes(query.status)) {
    throw invalidQuery("status must be Applied, Interview, Offered, or Placed");
  }

  const page = readPositiveInteger(query.page, "page", 1);
  if (query.limit !== undefined && query.pageSize !== undefined && query.limit !== query.pageSize) {
    throw invalidQuery("limit and pageSize must match when both are provided");
  }
  const pageSize = readPositiveInteger(query.limit ?? query.pageSize, "limit", 10, 100);
  const filter = {};
  const normalizedSearch = search?.trim();
  if (query.status) filter.status = query.status;
  if (normalizedSearch) filter.search = normalizedSearch;

  return { filter, page, pageSize };
}