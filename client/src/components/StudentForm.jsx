import { useRef, useState } from 'react'
import { validateStudent } from '../utils/studentValidation.js'

const statuses = ['Applied', 'Interview', 'Offered', 'Placed']

function StudentForm({ student, onClose, onSubmit }) {
  const [values, setValues] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    course: student?.course ?? '',
    status: student?.status ?? 'Applied',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionLock = useRef(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submissionLock.current) return

    const validationErrors = validateStudent(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    submissionLock.current = true
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } catch (submitError) {
      setErrors(submitError.fieldErrors ?? {})
      setError(submitError.message || 'Unable to save student. Please try again.')
    } finally {
      submissionLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !isSubmitting && onClose()}>
      <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">STUDENT DIRECTORY</p>
            <h2 id="student-form-title">{student ? 'Edit student' : 'Add student'}</h2>
          </div>
          <button className="modal-close" type="button" aria-label="Close form" onClick={onClose} disabled={isSubmitting}>×</button>
        </div>
        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            Student name
            <input id="student-name" name="name" value={values.name} onChange={updateField} autoFocus required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'student-name-error' : undefined} />
            {errors.name && <span className="field-error" id="student-name-error">{errors.name}</span>}
          </label>
          <label className="form-field">
            Email address
            <input id="student-email" name="email" type="email" value={values.email} onChange={updateField} required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'student-email-error' : undefined} />
            {errors.email && <span className="field-error" id="student-email-error">{errors.email}</span>}
          </label>
          <label className="form-field">
            Course
            <input id="student-course" name="course" value={values.course} onChange={updateField} placeholder="e.g. B.Tech CSE" required aria-invalid={Boolean(errors.course)} aria-describedby={errors.course ? 'student-course-error' : undefined} />
            {errors.course && <span className="field-error" id="student-course-error">{errors.course}</span>}
          </label>
          <label className="form-field">
            Placement status
            <select id="student-status" name="status" value={values.status} onChange={updateField} required aria-invalid={Boolean(errors.status)} aria-describedby={errors.status ? 'student-status-error' : undefined}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            {errors.status && <span className="field-error" id="student-status-error">{errors.status}</span>}
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="cancel-button" type="button" onClick={onClose} disabled={isSubmitting}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : student ? 'Save changes' : 'Add student'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default StudentForm