import { useState } from 'react'
import { getStudentValidationErrors } from '../utils/studentValidation.js'

const statuses = ['Applied', 'Interview', 'Offered', 'Placed']

function StudentForm({ student, onClose, onSubmit }) {
  const [values, setValues] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    course: student?.course ?? '',
    status: student?.status ?? '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return
    const validationErrors = getStudentValidationErrors(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)
    setSubmitError('')
    try {
      await onSubmit(values)
    } catch (error) {
      setSubmitError(error.message || 'Unable to save this student. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => !isSaving && event.target === event.currentTarget && onClose()}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">STUDENT DIRECTORY</p>
            <h2 id="student-form-title">{student ? 'Edit student' : 'Add student'}</h2>
          </div>
          <button className="modal-close" type="button" aria-label="Close form" onClick={onClose} disabled={isSaving}>×</button>
        </div>
        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            Student name
            <input name="name" value={values.name} onChange={updateField} autoFocus aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'student-name-error' : undefined} />
            {errors.name && <span className="field-error" id="student-name-error">{errors.name}</span>}
          </label>
          <label className="form-field">
            Email address
            <input name="email" type="email" value={values.email} onChange={updateField} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'student-email-error' : undefined} />
            {errors.email && <span className="field-error" id="student-email-error">{errors.email}</span>}
          </label>
          <label className="form-field">
            Course
            <input name="course" value={values.course} onChange={updateField} placeholder="e.g. B.Tech CSE" aria-invalid={Boolean(errors.course)} aria-describedby={errors.course ? 'student-course-error' : undefined} />
            {errors.course && <span className="field-error" id="student-course-error">{errors.course}</span>}
          </label>
          <label className="form-field">
            Placement status
            <select name="status" value={values.status} onChange={updateField} aria-invalid={Boolean(errors.status)} aria-describedby={errors.status ? 'student-status-error' : undefined}>
              <option value="">Select a status</option>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            {errors.status && <span className="field-error" id="student-status-error">{errors.status}</span>}
          </label>
          {submitError && <p className="form-error" role="alert">{submitError}</p>}
          <div className="form-actions">
            <button className="cancel-button" type="button" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : student ? 'Save changes' : 'Add student'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default StudentForm
