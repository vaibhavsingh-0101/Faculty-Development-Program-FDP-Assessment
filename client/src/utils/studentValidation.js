export function validateStudent(student) {
  const errors = {}
  const name = typeof student?.name === 'string' ? student.name.trim() : ''
  const email = typeof student?.email === 'string' ? student.email.trim() : ''
  const course = typeof student?.course === 'string' ? student.course.trim() : ''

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