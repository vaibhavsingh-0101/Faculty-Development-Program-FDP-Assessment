const statuses = new Set(["Applied", "Interview", "Offered", "Placed"]);

export class StudentQueryError extends Error {
  constructor(message) { super(message); this.name = "StudentQueryError"; }
}

export function buildStudentQuery(query = {}) {
  const allowed = new Set(["q", "search", "status", "page", "pageSize", "limit"]);
  for (const key of Object.keys(query)) {
    if (!allowed.has(key)) throw new StudentQueryError(`Unsupported query parameter: ${key}`);
    if (Array.isArray(query[key]) || typeof query[key] === "object") throw new StudentQueryError(`Invalid ${key} query parameter`);
  }
  const search = String(query.q ?? query.search ?? "").trim();
  if (search.length > 100) throw new StudentQueryError("Search must be 100 characters or fewer");
  const status = query.status ?? "";
  if (status && !statuses.has(status)) throw new StudentQueryError("Invalid placement status");
  const rawPageSize = query.pageSize ?? query.limit ?? "10";
  const parsePositive = (value, label, max) => {
    if (!/^\d+$/.test(String(value)) || Number(value) < 1 || Number(value) > max) {
      throw new StudentQueryError(`${label} must be an integer between 1 and ${max}`);
    }
    return Number(value);
  };
  const page = parsePositive(query.page ?? "1", "Page", 1000000);
  const pageSize = parsePositive(rawPageSize, "Page size", 100);
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.search = search;
  return { filter, page, pageSize };
}
