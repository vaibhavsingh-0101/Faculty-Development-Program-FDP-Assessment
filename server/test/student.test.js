import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import Student from '../src/models/Student.js'
import { buildStudentQuery, toMongoStudentFilter } from '../src/utils/studentQuery.js'
import { getStudentWriteError, isStudentId, studentUpdateOptions } from '../src/utils/studentErrors.js'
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

test('duplicate email database errors map to HTTP 409', () => {
  assert.deepEqual(getStudentWriteError({ code: 11000 }, mongoose), {
    status: 409,
    message: 'A student with this email already exists',
  })
})

test('challenge 4: invalid student data and ids become client errors', async () => {
  assert.equal(isStudentId('507f1f77bcf86cd799439011', mongoose), true)
  assert.equal(isStudentId('not-an-id', mongoose), false)
  assert.equal(isStudentId('507f1f77bcf86cd79943901', mongoose), false)

  const cast = new mongoose.Error.CastError('ObjectId', 'bad', '_id')
  assert.deepEqual(getStudentWriteError(cast, mongoose), {
    status: 400,
    message: 'Invalid student id',
  })

  assert.deepEqual(studentUpdateOptions(), {
    returnDocument: 'after',
    runValidators: true,
    context: 'query',
  })

  const blank = new Student({ name: '   ', email: '   ', course: '   ', status: 'Applied' })
  await assert.rejects(blank.validate(), (error) => {
    assert.ok(error.errors.name)
    assert.ok(error.errors.email)
    assert.ok(error.errors.course)
    return true
  })

  const student = new Student({
    name: 'Aditi Sharma',
    email: 'not-an-email',
    course: 'B.Tech CSE',
    status: 'Pending',
  })
  await assert.rejects(student.validate(), (error) => {
    const result = getStudentWriteError(error, mongoose)
    assert.equal(result.status, 400)
    assert.equal(result.errors.email, 'Enter a valid email address.')
    assert.match(result.errors.status, /Applied, Interview, Offered, or Placed/)
    assert.equal(result.message.includes('stack'), false)
    assert.equal(JSON.stringify(result).includes('at '), false)
    return true
  })
})

test('challenge 3: list query validates and applies search, status, and pagination', () => {
  assert.deepEqual(buildStudentQuery({ q: 'aditi', status: 'Applied', page: '2', pageSize: '5' }), {
    filter: { status: 'Applied', search: 'aditi' },
    page: 2,
    pageSize: 5,
  })

  assert.deepEqual(buildStudentQuery({}), { filter: {}, page: 1, pageSize: 10 })
  assert.deepEqual(buildStudentQuery({ q: '  ', status: 'All statuses', limit: '25' }), {
    filter: {},
    page: 1,
    pageSize: 25,
  })
  assert.deepEqual(toMongoStudentFilter({ status: 'Placed', search: 'a.b' }), {
    status: 'Placed',
    $or: [
      { name: { $regex: 'a\\.b', $options: 'i' } },
      { email: { $regex: 'a\\.b', $options: 'i' } },
    ],
  })

  assert.throws(() => buildStudentQuery({ status: 'Pending' }), /status/i)
  assert.throws(() => buildStudentQuery({ page: '0' }), /page/i)
  assert.throws(() => buildStudentQuery({ pageSize: 'abc' }), /page/i)
  assert.throws(() => buildStudentQuery({ limit: '101' }), /page/i)
  assert.deepEqual(buildStudentQuery({ page: '3', limit: '10' }), {
    filter: {},
    page: 3,
    pageSize: 10,
  })
})