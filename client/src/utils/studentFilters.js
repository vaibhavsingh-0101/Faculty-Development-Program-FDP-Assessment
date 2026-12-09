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

export function paginateStudents(students, page = 1, pageSize = 10) {
  const total = students.length
  const pages = total === 0 ? 0 : Math.ceil(total / pageSize)
  const current = pages === 0 ? 1 : Math.min(Math.max(page, 1), pages)
  const start = (current - 1) * pageSize

  return {
    data: students.slice(start, start + pageSize),
    pagination: { page: current, pageSize, total, pages },
  }
}
