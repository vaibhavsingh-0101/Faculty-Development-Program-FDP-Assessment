const statuses = ['Applied', 'Interview', 'Offered', 'Placed']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateStudent(student, existingStudents = []) {
  const errors = {}
  const name = student.name.trim()
  const email = student.email.trim().toLocaleLowerCase()
  const course = student.course.trim()

  if (!name) errors.name = 'Student name is required.'
  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else if (existingStudents.some((record) => (
    record._id !== student._id && record.email.trim().toLocaleLowerCase() === email
  ))) {
    errors.email = 'A student with this email already exists.'
  }
  if (!course) errors.course = 'Course is required.'
  if (!statuses.includes(student.status)) errors.status = 'Select a valid placement status.'

  return errors
}