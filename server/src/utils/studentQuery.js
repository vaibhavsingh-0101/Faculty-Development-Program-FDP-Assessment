function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildStudentQuery(query = {}) {
  const search = typeof query.q === "string" ? query.q.trim() : "";
  const filter = search
    ? {
        $or: [
          { name: { $regex: escapeRegex(search), $options: "i" } },
          { email: { $regex: escapeRegex(search), $options: "i" } },
        ],
      }
    : {};

  return { filter, page: 1, pageSize: 10 };
}