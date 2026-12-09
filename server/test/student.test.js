import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import Student from '../src/models/Student.js'
import { buildStudentQuery } from '../src/utils/studentQuery.js'
import { getStudentWriteError } from '../src/utils/studentErrors.js'
import { assessmentStudents } from '../src/data/assessmentStudents.js'

test('assessment seed records are unique and valid for the Student schema', async () => {
  const normalizedEmails = assessmentStudents.map(({ email }) => email.trim().toLowerCase())
  assert.equal(assessmentStudents.length, 25)
  assert.equal(new Set(normalizedEmails).size, assessmentStudents.length)

  for (const record of assessmentStudents) {
    await new Student(record).validate()
  }
})

test('student schema requires the core fields and timestamps', async () => {
  const student = new Student({})
  await assert.rejects(student.validate(), (error) => {
    assert.ok(error.errors.name)
    assert.ok(error.errors.email)
    assert.ok(error.errors.course)
    return true
  })
  assert.equal(Student.schema.options.timestamps, true)
})

test('student schema restricts placement status and declares unique normalized email', async () => {
  const student = new Student({
    name: 'Aditi Sharma',
    email: ' ADITI@EXAMPLE.EDU ',
    course: 'B.Tech CSE',
    status: 'Pending',
  })
  await assert.rejects(student.validate(), (error) => Boolean(error.errors.status))
  assert.equal(student.email, 'aditi@example.edu')
  assert.equal(Student.schema.path('email').options.unique, true)
})

test('student schema requires an explicit status and rejects malformed email addresses', async () => {
  const missingStatus = new Student({
    name: 'Aditi Sharma',
    email: 'aditi@example.edu',
    course: 'B.Tech CSE',
  })
  await assert.rejects(missingStatus.validate(), (error) => Boolean(error.errors.status))

  const invalidEmail = new Student({
    name: 'Aditi Sharma',
    email: 'not-an-email',
    course: 'B.Tech CSE',
    status: 'Applied',
  })
  await assert.rejects(invalidEmail.validate(), (error) => Boolean(error.errors.email))
})

test('duplicate email database errors map to HTTP 409', () => {
  assert.deepEqual(getStudentWriteError({ code: 11000 }, mongoose), {
    status: 409,
    message: 'A student with this email already exists',
  })
})

test('list query applies search, status, and pagination parameters', () => {
  assert.deepEqual(buildStudentQuery({ q: 'aditi', status: 'Applied', page: '2', pageSize: '5' }), {
    filter: { status: 'Applied', search: 'aditi' },
    page: 2,
    pageSize: 5,
  })
  assert.deepEqual(buildStudentQuery({ search: ' aditi ', limit: '25' }), {
    filter: { search: 'aditi' },
    page: 1,
    pageSize: 25,
  })
})

test('list query consistently rejects invalid pagination and statuses', () => {
  assert.throws(() => buildStudentQuery({ page: '0' }), { status: 400 })
  assert.throws(() => buildStudentQuery({ limit: '101' }), { status: 400 })
  assert.throws(() => buildStudentQuery({ status: 'Pending' }), { status: 400 })
  assert.throws(() => buildStudentQuery({ q: 'x', unexpected: 'value' }), { status: 400 })
})

test('write validation errors return field messages without internal details', () => {
  const validationError = new mongoose.Error.ValidationError()
  validationError.addError('email', new mongoose.Error.ValidatorError({ message: 'Email address must be valid' }))

  assert.deepEqual(getStudentWriteError(validationError, mongoose), {
    status: 400,
    message: 'Student data is invalid',
    errors: { email: 'Email address must be valid' },
  })
})