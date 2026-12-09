
export function validateStudent(student, students = [], editingId = null) {
  if (!student.name.trim()) {
    return 'Mr. first enter your name here';
  }

  if (!student.email.trim()) {
    return 'Who will write email?? Mein likhunga?? kon likhega??';
  }

  if (!/^\S+@\S+\.\S+$/.test(student.email)) {
    return 'Shi se likh email.. glti ki h regex matters';
  }

  if (!student.course.trim()) {
    return 'Invertis me konse course me h??';
  }

  // if (!student.status) {
  //   return 'Naukari mili??';
  // }

  const duplicate = students.find(
    (s) =>
      s.email.toLowerCase() === student.email.trim().toLowerCase() &&
      s._id !== editingId
  );

  if (duplicate) {
    return 'Email already exists.';
  }

  return '';
}
