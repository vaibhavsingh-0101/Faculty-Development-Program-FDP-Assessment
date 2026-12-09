export const VALID_STATUSES = ['Applied', 'Interview', 'Offered', 'Placed']

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateStudentFields(student, existingStudents = [], currentId = null) {
  const errors = {}
  const name = (student.name || '').trim()
  const email = (student.email || '').trim().toLowerCase()
  const course = (student.course || '').trim()
  const status = student.status || ''

  if (!name) {
    errors.name = 'Student name is required.'
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.'
  } else if (
    existingStudents.some(
      (item) => item._id !== currentId && item.email.trim().toLowerCase() === email,
    )
  ) {
    errors.email = 'A student with this email already exists.'
  }

  if (!course) {
    errors.course = 'Course is required.'
  }

  if (!status || !VALID_STATUSES.includes(status)) {
    errors.status = 'Please select a valid placement status.'
  }

  return errors
}

export function validateStudent(student, existingStudents = [], currentId = null) {
  const target = student.status === undefined ? { ...student, status: 'Applied' } : student
  const errors = validateStudentFields(target, existingStudents, currentId)
  const firstError = Object.values(errors)[0]
  return firstError || ''
}
