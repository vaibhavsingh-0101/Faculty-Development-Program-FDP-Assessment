export const VALID_STATUSES = ["Applied", "Interview", "Offered", "Placed"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudentFields(
  student,
  existingStudents = [],
  currentStudentId = null,
) {
  const errors = {};
  const name = (student?.name ?? "").trim();
  const email = (student?.email ?? "").trim().toLowerCase();
  const course = (student?.course ?? "").trim();
  const status = (student?.status ?? "").trim();

  if (!name) {
    errors.name = "Student name is required.";
  }

  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  } else if (
    Array.isArray(existingStudents) &&
    existingStudents.some(
      (record) =>
        (record.email ?? "").trim().toLowerCase() === email &&
        record._id !== currentStudentId,
    )
  ) {
    errors.email = "A student with this email already exists.";
  }

  if (!course) {
    errors.course = "Course is required.";
  }

  if (!status) {
    errors.status = "Placement status is required.";
  } else if (!VALID_STATUSES.includes(status)) {
    errors.status = "Select a valid placement status.";
  }

  return errors;
}

export function validateStudent(
  student,
  existingStudents = [],
  currentStudentId = null,
) {
  const candidate = {
    ...student,
    status: student?.status === undefined ? "Applied" : student.status,
  };
  const errors = validateStudentFields(
    candidate,
    existingStudents,
    currentStudentId,
  );
  const firstError =
    errors.name || errors.email || errors.course || errors.status || "";
  return firstError;
}
