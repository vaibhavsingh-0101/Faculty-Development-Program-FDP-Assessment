export function validateStudent(student) {
  if (!student.name.trim() || !student.email.trim() || !student.course.trim()) {
    return 'Name, email, and course are required.'
  }

  const email = student.email.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Enter a valid email address.'
  }

  return ''
}