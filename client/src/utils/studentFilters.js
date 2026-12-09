export function filterStudents(students, search = '', status = 'All statuses') {
  const term = search.trim().toLowerCase()

  return students.filter((student) => {
    const matchesStatus = !status || status === 'All statuses' || student.status === status
    if (!matchesStatus) return false
    if (!term) return true

    return (
      student.name.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term)
    )
  })
}
