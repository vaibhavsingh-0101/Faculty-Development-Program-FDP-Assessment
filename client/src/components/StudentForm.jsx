import { useState } from "react";
import {
  VALID_STATUSES,
  validateStudentFields,
} from "../utils/studentValidation.js";

function StudentForm({ student, existingStudents = [], onClose, onSubmit }) {
  const [values, setValues] = useState({
    name: student?.name ?? "",
    email: student?.email ?? "",
    course: student?.course ?? "",
    status: student?.status ?? "Applied",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setSubmitError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const errors = validateStudentFields(
      values,
      existingStudents,
      student?._id ?? null,
    );
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const cleanedValues = {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      course: values.course.trim(),
      status: values.status,
    };

    setSubmitting(true);
    setSubmitError("");

    try {
      await onSubmit(cleanedValues);
    } catch (error) {
      setSubmitError(error.message || "Unable to save student.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (!submitting && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="student-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-form-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">STUDENT DIRECTORY</p>
            <h2 id="student-form-title">
              {student ? "Edit student" : "Add student"}
            </h2>
          </div>
          <button
            className="modal-close"
            type="button"
            aria-label="Close form"
            disabled={submitting}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            Student name
            <input
              name="name"
              value={values.name}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              autoFocus
            />
            {fieldErrors.name && (
              <span className="field-error" id="name-error" role="alert">
                {fieldErrors.name}
              </span>
            )}
          </label>

          <label className="form-field">
            Email address
            <input
              name="email"
              type="email"
              value={values.email}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
            />
            {fieldErrors.email && (
              <span className="field-error" id="email-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </label>

          <label className="form-field">
            Course
            <input
              name="course"
              value={values.course}
              onChange={updateField}
              placeholder="e.g. B.Tech CSE"
              aria-invalid={Boolean(fieldErrors.course)}
              aria-describedby={fieldErrors.course ? "course-error" : undefined}
            />
            {fieldErrors.course && (
              <span className="field-error" id="course-error" role="alert">
                {fieldErrors.course}
              </span>
            )}
          </label>

          <label className="form-field">
            Placement status
            <select
              name="status"
              value={values.status}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.status)}
              aria-describedby={fieldErrors.status ? "status-error" : undefined}
            >
              <option value="">Select status</option>
              {VALID_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
            {fieldErrors.status && (
              <span className="field-error" id="status-error" role="alert">
                {fieldErrors.status}
              </span>
            )}
          </label>

          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}

          <div className="form-actions">
            <button
              className="cancel-button"
              type="button"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="primary-button"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Saving…"
                : student
                  ? "Save changes"
                  : "Add student"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default StudentForm;
