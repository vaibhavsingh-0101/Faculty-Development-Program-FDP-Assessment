export function filterStudents(students, search, status) {
  const normalizedSearch = typeof search === 'string' ? search.trim().toLowerCase() : ''
  const normalizedStatus = typeof status === 'string' ? status.trim() : ''

  return students.filter((student) => {
    const name = typeof student.name === 'string' ? student.name.toLowerCase() : ''
    const email = typeof student.email === 'string' ? student.email.toLowerCase() : ''
    const matchesSearch = !normalizedSearch
      || name.includes(normalizedSearch)
      || email.includes(normalizedSearch)
    const matchesStatus = !normalizedStatus
      || normalizedStatus === 'All statuses'
      || student.status === normalizedStatus

    return matchesSearch && matchesStatus
  })
}