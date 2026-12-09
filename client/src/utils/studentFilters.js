export function filterStudents(students, search, status) {
  const normalizedSearch = String(search ?? '').trim().toLocaleLowerCase()
  const hasStatusFilter = status && status !== 'All statuses'

  return students.filter((student) => {
    const matchesSearch = !normalizedSearch || [student.name, student.email]
      .some((value) => String(value ?? '').toLocaleLowerCase().includes(normalizedSearch))
    const matchesStatus = !hasStatusFilter || student.status === status

    return matchesSearch && matchesStatus
  })
}
