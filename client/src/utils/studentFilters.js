export function filterStudents(students, search, status) {
  // Challenge 1: implement immutable name/email search and status filtering.

  const searchId = search.trim().toLowerCase();
  return students.filter((std) => {
    const matchSearch =
      !searchId ||
      std.name.toLowerCase().includes(searchId) ||
      std.email.toLowerCase().includes(searchId);
    const matchStatus = status === "All statuses" || std.status === status;

    return matchSearch && matchStatus;
  });
}
