const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateStudentFields(student, existingStudents = [], currentStudentId = null) {
  const errors = {}
  const name = typeof student.name === 'string' ? student.name.trim() : ''
  const email = typeof student.email === 'string' ? student.email.trim() : ''
  const course = typeof student.course === 'string' ? student.course.trim() : ''
  const status = typeof student.status === 'string' ? student.status.trim() : ''

  if (!name) errors.name = 'Student name is required.'
  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else {
    const duplicate = existingStudents.some((item) => {
      const itemId = item._id ?? item.id
      const itemEmail = typeof item.email === 'string' ? item.email.trim().toLowerCase() : ''
      return itemId !== currentStudentId && itemEmail === email.toLowerCase()
    })
    if (duplicate) errors.email = 'A student with this email already exists.'
  }
  if (!course) errors.course = 'Course is required.'
  if (!status) errors.status = 'Placement status is required.'

  return errors
}

export function validateStudent(student, existingStudents = [], currentStudentId = null) {
  const errors = validateStudentFields(student, existingStudents, currentStudentId)
  return Object.values(errors)[0] ?? ''
}