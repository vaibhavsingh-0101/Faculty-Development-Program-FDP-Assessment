const allowedStatuses = new Set(["Applied", "Interview", "Offered", "Placed"]);
const defaultPageSize = 10;
const maximumPageSize = 100;

export class StudentQueryError extends Error {
  constructor(message) {
    super(message);
    this.name = "StudentQueryError";
  }
}

function readTextParameter(query, names, label) {
  const providedName = names.find((name) => query[name] !== undefined);
  if (!providedName) return "";

  const value = query[providedName];
  if (typeof value !== "string") {
    throw new StudentQueryError(`${label} must be a single text value`);
  }

  return value.trim();
}

function readPositiveInteger(value, name, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new StudentQueryError(`${name} must be a positive integer`);
  }

  const parsedValue = Number(value);
  if (!Number.isSafeInteger(parsedValue) || parsedValue > maximum) {
    throw new StudentQueryError(`${name} must not exceed ${maximum}`);
  }

  return parsedValue;
}

export function buildStudentQuery(query) {
  const search = readTextParameter(query, ["q", "search"], "Search");
  const status = readTextParameter(query, ["status"], "Status");

  if (status && !allowedStatuses.has(status)) {
    throw new StudentQueryError("Status is not a valid placement status");
  }

  const page = readPositiveInteger(query.page, "page", 1);
  const requestedPageSize = query.pageSize ?? query.limit;
  const pageSize = readPositiveInteger(
    requestedPageSize,
    query.pageSize === undefined ? "limit" : "pageSize",
    defaultPageSize,
    maximumPageSize,
  );
  const filter = {};

  if (status) filter.status = status;
  if (search) filter.search = search;

  return { filter, page, pageSize };
}

export function buildStudentDatabaseFilter(filter) {
  const databaseFilter = {};

  if (filter.status) databaseFilter.status = filter.status;
  if (filter.search) {
    const escapedSearch = filter.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    databaseFilter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  return databaseFilter;
}