const allowedStatuses = ["Applied", "Interview", "Offered", "Placed"];
const allowedParameters = new Set(["q", "search", "status", "page", "limit", "pageSize"]);

function readSingleValue(query, key) {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new Error(`Query parameter "${key}" must be provided once`);
  }
  return value;
}

function parsePositiveInteger(value, key, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error(`Query parameter "${key}" must be a positive integer`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > maximum) {
    throw new Error(`Query parameter "${key}" must not exceed ${maximum}`);
  }
  return parsed;
}

export function buildStudentQuery(query) {
  for (const key of Object.keys(query)) {
    if (!allowedParameters.has(key)) {
      throw new Error(`Unsupported query parameter "${key}"`);
    }
  }

  const querySearch = readSingleValue(query, "q");
  const searchParameter = readSingleValue(query, "search");
  if (querySearch !== undefined && searchParameter !== undefined) {
    throw new Error('Use either "q" or "search", not both');
  }
  const searchValue = querySearch ?? searchParameter;
  const statusValue = readSingleValue(query, "status");
  const pageValue = readSingleValue(query, "page");
  const pageSizeValue = readSingleValue(query, "pageSize");
  const limitValue = readSingleValue(query, "limit");
  const pageSize = parsePositiveInteger(pageSizeValue ?? limitValue, pageSizeValue !== undefined ? "pageSize" : "limit", 10, 100);

  if (pageSizeValue !== undefined && limitValue !== undefined && pageSizeValue !== limitValue) {
    throw new Error('Query parameters "limit" and "pageSize" must match when both are provided');
  }
  if (statusValue !== undefined && statusValue !== "" && !allowedStatuses.includes(statusValue)) {
    throw new Error("Query parameter \"status\" is invalid");
  }

  const filter = {};
  const search = searchValue?.trim();
  if (statusValue) filter.status = statusValue;
  if (search) filter.search = search;

  return {
    filter,
    page: parsePositiveInteger(pageValue, "page", 1),
    pageSize,
  };
}