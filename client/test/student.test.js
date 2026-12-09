import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleStudents } from '../src/data/sampleStudents.js'
import { validateStudent } from '../src/utils/studentValidation.js'
import { filterStudents } from '../src/utils/studentFilters.js'
import { createStudent, fetchStudents } from '../src/services/studentService.js'

test('sample preview contains the five fictional placement records', () => {
  assert.equal(sampleStudents.length, 5)
  assert.deepEqual(sampleStudents.map(({ name }) => name), [
    'Aditi Sharma', 'Rahul Verma', 'Neha Singh', 'Arjun Mehta', 'Priya Gupta',
  ])
})

test('form validation rejects missing required fields', () => {
  assert.deepEqual(validateStudent({ name: '', email: 'a@example.edu', course: 'BCA', status: 'Applied' }), {
    name: 'Student name is required.',
  })
  assert.deepEqual(validateStudent({
    name: 'Aditi Sharma', email: 'a@example.edu', course: 'BCA', status: 'Placed',
  }), {})
})

test('search and status filtering work together without mutating preview records', () => {
  assert.deepEqual(filterStudents(sampleStudents, 'SHARMA', 'Applied'), [sampleStudents[0]])
  assert.deepEqual(filterStudents(sampleStudents, 'RAHUL.VERMA@EXAMPLE.EDU', 'Interview'), [sampleStudents[1]])
  assert.deepEqual(filterStudents(sampleStudents, 'nobody', 'All statuses'), [])
  assert.equal(filterStudents(sampleStudents, '', 'All statuses').length, sampleStudents.length)
})

test('validation returns field-specific errors for invalid and duplicate email values', () => {
  assert.equal(validateStudent({
    name: 'Aditi', email: 'not-an-email', course: 'BCA', status: 'Applied',
  }).email, 'Enter a valid email address.')
  assert.equal(validateStudent({
    name: 'Aditi', email: 'ADITI@EXAMPLE.EDU', course: 'BCA', status: 'Applied',
  }, [sampleStudents[0]]).email, 'A student with this email already exists.')
  assert.deepEqual(validateStudent({
    name: 'Aditi', email: 'aditi.sharma@example.edu', course: 'BCA', status: 'Placed', _id: 'sample-1',
  }, [sampleStudents[0]]), {})
})

test('student service reports failed responses instead of returning success data', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(JSON.stringify({ success: false, message: 'Database unavailable' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  })

  test('student service returns API records and pagination and supports updates', async () => {
    const originalFetch = globalThis.fetch
    const requests = []
    globalThis.fetch = async (url, options) => {
      requests.push({ url: String(url), method: options?.method ?? 'GET' })
      return new Response(JSON.stringify({
        success: true,
        data: [{ _id: 'student-1' }],
        pagination: { page: 2, pageSize: 10, total: 11, pages: 2 },
      }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }

    try {
      const { fetchStudents, updateStudent } = await import('../src/services/studentService.js')
      const result = await fetchStudents({ q: 'Aditi', status: 'Placed', page: 2, limit: 10 })
      assert.equal(result.records[0]._id, 'student-1')
      assert.equal(result.pagination.total, 11)
      await updateStudent('student-1', { name: 'Aditi' })
      assert.match(requests[0].url, /q=Aditi/)
      assert.match(requests[0].url, /status=Placed/)
      assert.equal(requests[1].method, 'PUT')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  try {
    await assert.rejects(fetchStudents(), /Database unavailable/)
    await assert.rejects(createStudent({ name: 'Aditi' }), /Database unavailable/)
  } finally {
    globalThis.fetch = originalFetch
  }
})