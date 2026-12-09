const statuses = new Set(["Applied", "Interview", "Offered", "Placed"]);
const defaultPageSize = 10;
const maxPageSize = 100;

export class StudentQueryError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}



function readSingleValue(query, key, alias) {
  const value = query[key] ?? (alias ? query[alias] : undefined);
  if (Array.isArray(value)) {
    throw new StudentQueryError(`Query parameter "${key}" must be provided once`);
  }
  if (value !== undefined && typeof value !== "string") {
    throw new StudentQueryError(`Query parameter "${key}" must be a string`);
  }
  return value;
}

function positiveInteger(value, name, fallback, maximum) {
  if (value === undefined || value === "") return fallback;
  if (!/^\d+$/.test(String(value))) {
    throw new StudentQueryError(`Query parameter "${name}" must be a positive integer`);
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || (maximum && number > maximum)) {
    throw new StudentQueryError(`Query parameter "${name}" must be between 1 and ${maximum ?? "the maximum safe integer"}`);
  }
  return number;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildStudentQuery(query) {
  const search = readSingleValue(query, "q", "search")?.trim();
  const status = readSingleValue(query, "status");
  const page = positiveInteger(readSingleValue(query, "page"), "page", 1);
  const pageSize = positiveInteger(
    readSingleValue(query, "limit", "pageSize"),
    "limit",
    defaultPageSize,
    maxPageSize
  );

  if (status && !statuses.has(status)) {
    throw new StudentQueryError("Query parameter \"status\" must be a valid placement status");
  }

  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const expression = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: expression }, { email: expression }];
  }

  return { filter, page, pageSize };
}