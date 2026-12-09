export function validateStudent(student) {
  const errors = getStudentValidationErrors(student)
  return Object.values(errors)[0] ?? ''
}

export function getStudentValidationErrors(student) {
  const errors = {}
  const name = student.name.trim()
  const email = student.email.trim()
  const course = student.course.trim()

  if (!name) errors.name = 'Student name is required.'
  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!course) errors.course = 'Course is required.'
  if (!['Applied', 'Interview', 'Offered', 'Placed'].includes(student.status)) {
    errors.status = 'Choose a valid placement status.'
  }

  return errors
}