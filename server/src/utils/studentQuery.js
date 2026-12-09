export function buildStudentQuery(_query) {
    
  const { search, status, page, pageSize } = _query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  if (status) {
    filter.status = status;
  }

  return {
    filter,
    page: parseInt(page) || 1,
    pageSize: parseInt(pageSize) || 10
  };
}