import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import Student from '../src/models/Student.js'
import {
  buildStudentDatabaseFilter,
  buildStudentQuery,
  StudentQueryError,
} from '../src/utils/studentQuery.js'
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

test('student schema rejects malformed email addresses', async () => {
  const student = new Student({
    name: 'Aditi Sharma',
    email: 'not-an-email',
    course: 'B.Tech CSE',
    status: 'Applied',
  })

  await assert.rejects(student.validate(), (error) => Boolean(error.errors.email))
})

test('duplicate email database errors map to HTTP 409', () => {
  assert.deepEqual(getStudentWriteError({ code: 11000 }, mongoose), {
    status: 409,
    message: 'A student with this email already exists',
  })
})

test('student validation and malformed ID errors are safe client errors', async () => {
  const student = new Student({ name: 'Aditi', email: 'bad-email', course: 'BCA' })
  await assert.rejects(student.validate(), (error) => {
    const result = getStudentWriteError(error, mongoose)
    assert.equal(result.status, 400)
    assert.match(result.message, /email address must be valid/i)
    assert.doesNotMatch(result.message, /bad-email/)
    return true
  })

  assert.deepEqual(getStudentWriteError(
    { name: 'CastError', kind: 'ObjectId' },
    mongoose,
  ), {
    status: 400,
    message: 'Student ID is not valid',
  })
})

test('challenge 3: list query applies search, status, and pagination', () => {
  assert.deepEqual(buildStudentQuery({ q: 'aditi', status: 'Applied', page: '2', pageSize: '5' }), {
    filter: { status: 'Applied', search: 'aditi' },
    page: 2,
    pageSize: 5,
  })
  assert.deepEqual(buildStudentQuery({ search: '  aditi  ', limit: '20' }), {
    filter: { search: 'aditi' },
    page: 1,
    pageSize: 20,
  })
})

test('student list query rejects invalid filters and pagination values', () => {
  for (const query of [
    { status: 'Pending' },
    { q: ['aditi'] },
    { page: '0' },
    { page: '1.5' },
    { limit: '101' },
  ]) {
    assert.throws(() => buildStudentQuery(query), StudentQueryError)
  }
})

test('student database filter searches both name and email with literal text', () => {
  assert.deepEqual(buildStudentDatabaseFilter({ status: 'Applied', search: 'a.b' }), {
    status: 'Applied',
    $or: [
      { name: { $regex: 'a\\.b', $options: 'i' } },
      { email: { $regex: 'a\\.b', $options: 'i' } },
    ],
  })
})