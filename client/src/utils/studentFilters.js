export const ALL_STATUSES = 'All statuses'

export function filterStudents(students, search = '', status = ALL_STATUSES) {
  const searchTerm = search.trim().toLowerCase()
  const showEveryStatus = !status || status === ALL_STATUSES

  return students.filter((student) => {
    const matchesStatus = showEveryStatus || student.status === status
    const matchesSearch = !searchTerm
      || student.name.toLowerCase().includes(searchTerm)
      || student.email.toLowerCase().includes(searchTerm)

    return matchesStatus && matchesSearch
  })
}
