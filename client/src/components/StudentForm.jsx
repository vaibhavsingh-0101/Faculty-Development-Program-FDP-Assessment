import { useState } from 'react'
import { PLACEMENT_STATUSES, getStudentErrors } from '../utils/studentValidation.js'

function StudentForm({ student, existingStudents = [], onClose, onSubmit }) {
  const isEditing = Boolean(student)
  const [values, setValues] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    course: student?.course ?? '',
    status: student?.status ?? 'Applied',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const errors = getStudentErrors(values, existingStudents, student?._id)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSaving(true)
    try {
      await onSubmit({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        course: values.course.trim(),
        status: values.status,
      })
    } catch (error) {
      const serverErrors = error.fieldErrors ?? {}
      const fields = Object.keys(serverErrors)
      if (fields.length > 0) setFieldErrors(serverErrors)
      setSubmitError(fields.length === 1 ? '' : (error.message || 'Could not save the student.'))
      setSaving(false)
    }
  }

  function fieldProps(name) {
    const hasError = Boolean(fieldErrors[name])
    return {
      name,
      value: values[name],
      onChange: updateField,
      disabled: saving,
      'aria-invalid': hasError,
      'aria-describedby': hasError ? `${name}-error` : undefined,
    }
  }

  function renderFieldError(name) {
    if (!fieldErrors[name]) return null
    return <span className="field-error" id={`${name}-error`}>{fieldErrors[name]}</span>
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !saving && onClose()}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">STUDENT DIRECTORY</p>
            <h2 id="student-form-title">{isEditing ? 'Edit student' : 'Add student'}</h2>
          </div>
          <button className="modal-close" type="button" aria-label="Close form" onClick={onClose} disabled={saving}>×</button>
        </div>
        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            Student name
            <input {...fieldProps('name')} autoFocus />
            {renderFieldError('name')}
          </label>
          <label className="form-field">
            Email address
            <input {...fieldProps('email')} type="email" />
            {renderFieldError('email')}
          </label>
          <label className="form-field">
            Course
            <input {...fieldProps('course')} placeholder="e.g. B.Tech CSE" />
            {renderFieldError('course')}
          </label>
          <label className="form-field">
            Placement status
            <select {...fieldProps('status')}>
              {PLACEMENT_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            {renderFieldError('status')}
          </label>
          {submitError && <p className="form-error" role="alert">{submitError}</p>}
          <div className="form-actions">
            <button className="cancel-button" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? 'Saving…' : isEditing ? 'save student' : 'Add Student'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default StudentForm
