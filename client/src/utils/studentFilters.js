export function filterStudents(students, search, status) {
  // Challenge 1: implement immutable name/email search and status filtering.

  return students.filter((student) => {
    const value = search.trim().toLowerCase();

    // a = search match
    const a =
      student.name.toLowerCase().includes(value) ||
      student.email.toLowerCase().includes(value);

    // b = status match
    const b = status === "All statuses" || student.status === status;

    return a && b;
  });
}
