import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleStudents } from '../src/data/sampleStudents.js'
import { getStudentValidationErrors, validateStudent } from '../src/utils/studentValidation.js'
import { filterStudents } from '../src/utils/studentFilters.js'
import { createStudent, fetchStudents, updateStudent } from '../src/services/studentService.js'

test('sample preview contains the five fictional placement records', () => {
  assert.equal(sampleStudents.length, 5)
  assert.deepEqual(sampleStudents.map(({ name }) => name), [
    'Aditi Sharma', 'Rahul Verma', 'Neha Singh', 'Arjun Mehta', 'Priya Gupta',
  ])
})

test('form validation rejects missing required fields', () => {
  assert.match(validateStudent({ name: '', email: 'a@example.edu', course: 'BCA', status: 'Applied' }), /required/i)
  assert.equal(validateStudent({ name: 'Aditi Sharma', email: 'a@example.edu', course: 'BCA', status: 'Applied' }), '')
})

test('search and status filtering work together without mutating records', () => {
  assert.deepEqual(filterStudents(sampleStudents, 'SHARMA', 'Applied'), [sampleStudents[0]])
  assert.deepEqual(filterStudents(sampleStudents, 'EXAMPLE.EDU', 'Placed'), [sampleStudents[3]])
  assert.deepEqual(filterStudents(sampleStudents, 'no-match', 'All statuses'), [])
  assert.equal(sampleStudents.length, 5)
})

test('form validation returns field-specific required and email-format errors', () => {
  const errors = getStudentValidationErrors({ name: '', email: 'not-an-email', course: '', status: '' })
  assert.match(errors.name, /required/i)
  assert.match(errors.email, /valid email/i)
  assert.match(errors.course, /required/i)
  assert.match(errors.status, /status/i)
  assert.match(validateStudent({ name: 'Aditi', email: 'not-an-email', course: 'BCA', status: 'Applied' }), /email/i)
})

test('student service reports failed responses instead of returning success data', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(JSON.stringify({ success: false, message: 'Database unavailable' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  })

  try {
    await assert.rejects(fetchStudents(), /Database unavailable/)
    await assert.rejects(createStudent({ name: 'Aditi' }), /Database unavailable/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('student service sends API search filters and returns pagination data', async () => {
  const originalFetch = globalThis.fetch
  let requestedUrl
  globalThis.fetch = async (url) => {
    requestedUrl = url
    return new Response(JSON.stringify({
      success: true,
      data: [sampleStudents[0]],
      pagination: { page: 2, pageSize: 10, total: 11, pages: 2 },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }

  try {
    const result = await fetchStudents({ search: 'Aditi Sharma', status: 'Applied', page: 2 })
    assert.match(requestedUrl, /q=Aditi\+Sharma/)
    assert.match(requestedUrl, /status=Applied/)
    assert.match(requestedUrl, /page=2/)
    assert.deepEqual(result, {
      records: [sampleStudents[0]],
      pagination: { page: 2, pageSize: 10, total: 11, pages: 2 },
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('student service updates the selected API record', async () => {
  const originalFetch = globalThis.fetch
  let requestUrl
  let requestOptions
  globalThis.fetch = async (url, options) => {
    requestUrl = url
    requestOptions = options
    return new Response(JSON.stringify({ success: true, data: { ...sampleStudents[0], course: 'MCA' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const updated = await updateStudent('student-id', { ...sampleStudents[0], course: 'MCA' })
    assert.match(requestUrl, /\/students\/student-id$/)
    assert.equal(requestOptions.method, 'PUT')
    assert.equal(JSON.parse(requestOptions.body).course, 'MCA')
    assert.equal(updated.course, 'MCA')
  } finally {
    globalThis.fetch = originalFetch
  }
})