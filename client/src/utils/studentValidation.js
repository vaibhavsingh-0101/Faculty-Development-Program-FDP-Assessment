const validStatuses = ['Applied', 'Interview', 'Offered', 'Placed']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function getStudentValidationErrors(student) {
  const errors = {}
  if (!String(student.name ?? '').trim()) errors.name = 'Enter the student name.'
  if (!String(student.email ?? '').trim()) {
    errors.email = 'Enter an email address.'
  } else if (!emailPattern.test(String(student.email).trim())) {
    errors.email = 'Enter a valid email address (for example, name@example.edu).'
  }
  if (!String(student.course ?? '').trim()) errors.course = 'Enter the student course.'
  if (!validStatuses.includes(student.status)) errors.status = 'Select a placement status.'
  return errors
}

export function validateStudent(student) {
  const errors = getStudentValidationErrors(student)
  return Object.values(errors)[0] ?? ''
}
