export const ALL_STATUSES = 'All statuses'
export const DEFAULT_PAGE_SIZE = 10

export function filterStudents(students, search = '', status = ALL_STATUSES) {
  const searchTerm = search.trim().toLowerCase()
  const showEveryStatus = !status || status === ALL_STATUSES

  return (students ?? []).filter((student) => {
    const name = student?.name?.toLowerCase?.() ?? ''
    const email = student?.email?.toLowerCase?.() ?? ''
    const matchesStatus = showEveryStatus || student?.status === status
    const matchesSearch = !searchTerm || name.includes(searchTerm) || email.includes(searchTerm)

    return matchesStatus && matchesSearch
  })
}

export function paginateStudents(students, page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const list = students ?? []
  const total = list.length
  const size = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE)
  const pages = total === 0 ? 0 : Math.ceil(total / size)
  const current = pages === 0 ? 1 : Math.min(Math.max(Number(page) || 1, 1), pages)
  const start = (current - 1) * size

  return {
    data: list.slice(start, start + size),
    pagination: { page: current, pageSize: size, total, pages },
  }
}
