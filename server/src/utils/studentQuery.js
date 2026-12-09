const PLACEMENT_STATUSES = ["Applied", "Interview", "Offered", "Placed"];
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

export class StudentQueryError extends Error {
  constructor(message) {
    super(message);
    this.name = "StudentQueryError";
    this.statusCode = 400;
  }
}

function blank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function positiveInt(value, fallback, label, max = Number.MAX_SAFE_INTEGER) {
  if (blank(value)) return fallback;
  const text = String(value).trim();
  if (!/^[1-9]\d*$/.test(text)) {
    throw new StudentQueryError(`Invalid ${label}`);
  }
  const parsed = Number(text);
  if (parsed > max) {
    throw new StudentQueryError(`Invalid ${label}`);
  }
  return parsed;
}

export function buildStudentQuery(query = {}) {
  const filter = {};
  const search = blank(query.q) ? "" : String(query.q).trim();
  const status = blank(query.status) ? "" : String(query.status).trim();

  if (status && status !== "All statuses") {
    if (!PLACEMENT_STATUSES.includes(status)) {
      throw new StudentQueryError("Invalid placement status");
    }
    filter.status = status;
  }

  if (search) filter.search = search;

  const page = positiveInt(query.page, DEFAULT_PAGE, "page");
  const pageSize = positiveInt(
    blank(query.pageSize) ? query.limit : query.pageSize,
    DEFAULT_PAGE_SIZE,
    "page size",
    MAX_PAGE_SIZE
  );

  return { filter, page, pageSize };
}

export function toMongoStudentFilter(filter = {}) {
  const mongoFilter = {};

  if (filter.status) mongoFilter.status = filter.status;

  if (filter.search) {
    const escaped = filter.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    mongoFilter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
    ];
  }

  return mongoFilter;
}
