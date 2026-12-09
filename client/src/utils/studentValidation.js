export const PLACEMENT_STATUSES = ['Applied', 'Interview', 'Offered', 'Placed']

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isEmailTaken(email, existingStudents, editingId) {
  return existingStudents.some((other) => (
    other._id !== editingId && other.email?.trim().toLowerCase() === email
  ))
}

export function getStudentErrors(student, existingStudents = [], editingId = null) {
  const errors = {}
  const email = student.email?.trim().toLowerCase() ?? ''

  if (!student.name?.trim()) {
    errors.name = 'Student name is required.'
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address, for example name@college.edu.'
  } else if (isEmailTaken(email, existingStudents, editingId)) {
    errors.email = 'Another student already uses this email address.'
  }

  if (!student.course?.trim()) {
    errors.course = 'Course is required.'
  }

  if (student.status !== undefined && !PLACEMENT_STATUSES.includes(student.status)) {
    errors.status = 'Placement status is required.'
  }

  return errors
}

export function validateStudent(student, existingStudents, editingId) {
  const [firstMessage = ''] = Object.values(getStudentErrors(student, existingStudents, editingId))
  return firstMessage
}
