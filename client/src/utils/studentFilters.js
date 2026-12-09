export function filterStudents(students, search, status) {
  const normalizedSearch = search.trim().toLowerCase()

  return students.filter((student) => {
    const matchesStatus = status === 'All statuses' || student.status === status
    const searchableText = `${student.name} ${student.email}`.toLowerCase()
    return matchesStatus && searchableText.includes(normalizedSearch)
  })
}