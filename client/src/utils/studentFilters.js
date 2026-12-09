export function filterStudents(students, search, status) {
  const normalizedSearch = search.trim().toLocaleLowerCase()

  return students.filter((student) => {
    const matchesSearch = !normalizedSearch
      || student.name.toLocaleLowerCase().includes(normalizedSearch)
      || student.email.toLocaleLowerCase().includes(normalizedSearch)
    const matchesStatus = !status || status === 'All statuses' || student.status === status

    return matchesSearch && matchesStatus
  })
}