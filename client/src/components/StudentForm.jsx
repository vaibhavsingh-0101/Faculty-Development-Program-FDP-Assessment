import { useState } from 'react'
import { VALID_STATUSES, validateStudentFields } from '../utils/studentValidation.js'

function StudentForm({ student, existingStudents = [], onClose, onSubmit }) {
  const [values, setValues] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    course: student?.course ?? '',
    status: student?.status ?? 'Applied',
  })
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const errors = validateStudentFields(values, existingStudents, student?._id ?? null)

    try {
      await onSubmit({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        course: values.course.trim(),
        status: values.status,
      })
    } catch (error) {
      setSubmitError(error.message)
    
      setSubmitting(false)
    }
  }

  function handleBackdropClick(event) {
    if (!submitting && event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={handleBackdropClick}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">STUDENT DIRECTORY</p>
            <h2 id="student-form-title">{student ? 'Edit student' : 'Add student'}</h2>
          </div>
          <button
            className="modal-close"
            type="button"
            aria-label="Close form"
            onClick={onClose}
            disabled={submitting}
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
              disabled={submitting}
              autoFocus
            />
          </label>
          <label className="form-field">
            Email address
            <input
              name="email"
              type="email"
              value={values.email}
              onChange={updateField}
              disabled={submitting}
            />
          </label>
          <label className="form-field">
            Course
            <input
              name="course"
              value={values.course}
              onChange={updateField}
              placeholder="e.g. B.Tech CSE"
              disabled={submitting}
            />
          </label>
          <label className="form-field">
            Placement status
            <select
              name="status"
              value={values.status}
              onChange={updateField}
              disabled={submitting}
            >
              {VALID_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <div className="form-actions">
            <button className="cancel-button" type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : student ? 'Save changes' : 'Add student'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default StudentForm