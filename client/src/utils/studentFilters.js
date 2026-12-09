export function filterStudents(students, search = '', status = 'All statuses') {
  if (!Array.isArray(students)) {
    return []
  }

  let searchText = '';
  if(typeof search === 'string'){
    searchText = search.trim().toLowerCase()
  }

  let statusText = ''
  if (typeof status === 'string') {
    statusText = status.trim()
  }

  const filterByStatus = statusText !== '' && statusText !== 'All statuses'

  return students.filter(function (student) {
    if (filterByStatus && student.status !== statusText) {
      return false
    }

    if (searchText === '') {
      return true
    }

    const studentName = (student.name ?? '').toLowerCase()
    const studentEmail = (student.email ?? '').toLowerCase()

    if (studentName.includes(searchText)) {
      return true
    }

    if (studentEmail.includes(searchText)) {
      return true
    }

    return false
  })
}