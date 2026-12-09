import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleStudents } from '../src/data/sampleStudents.js'
import { validateStudent } from '../src/utils/studentValidation.js'
import { filterStudents, paginateStudents } from '../src/utils/studentFilters.js'
import { buildStudentSearchParams, createStudent, fetchStudents } from '../src/services/studentService.js'

test('sample preview contains the five fictional placement records', () => {
  assert.equal(sampleStudents.length, 5)
  assert.deepEqual(sampleStudents.map(({ name }) => name), [
    'Aditi Sharma', 'Rahul Verma', 'Neha Singh', 'Arjun Mehta', 'Priya Gupta',
  ])
})

test('form validation rejects missing required fields', () => {
  assert.match(validateStudent({ name: '', email: 'a@example.edu', course: 'BCA' }), /required/i)
  assert.equal(validateStudent({ name: 'Aditi Sharma', email: 'a@example.edu', course: 'BCA' }), '')
})

test('challenge 1: search and status filtering work together', () => {
  assert.deepEqual(filterStudents(sampleStudents, 'SHARMA', 'Applied'), [sampleStudents[0]])
  assert.deepEqual(filterStudents(sampleStudents, 'sharma', 'Placed'), [])
  assert.deepEqual(filterStudents(sampleStudents, '  ', 'All statuses'), sampleStudents)
})

test('challenge 2: malformed and duplicate email values are rejected', () => {
  assert.match(validateStudent({ name: 'Aditi', email: 'not-an-email', course: 'BCA' }), /email/i)

  const duplicate = { name: 'Copy', email: ' ADITI.SHARMA@example.edu ', course: 'BCA', status: 'Applied' }
  assert.match(validateStudent(duplicate, sampleStudents), /already/i)
  assert.equal(validateStudent(duplicate, sampleStudents, 'sample-1'), '')
})

test('student requests send search, status, and pagination', () => {
  assert.equal(
    buildStudentSearchParams({ q: ' Aanya ', status: 'Applied', page: 2, pageSize: 5 }).toString(),
    'q=Aanya&status=Applied&page=2&pageSize=5',
  )
  assert.equal(buildStudentSearchParams({ q: ' ', status: 'All statuses' }).toString(), 'page=1&pageSize=10')
})

test('challenge 3: client pagination clamps empty and out-of-range pages', () => {
  assert.deepEqual(paginateStudents([], 4, 10), {
    data: [],
    pagination: { page: 1, pageSize: 10, total: 0, pages: 0 },
  })

  const pageTwo = paginateStudents(sampleStudents, 2, 2)
  assert.equal(pageTwo.pagination.page, 2)
  assert.equal(pageTwo.pagination.pages, 3)
  assert.equal(pageTwo.data.length, 2)

  const clamped = paginateStudents(sampleStudents, 99, 2)
  assert.equal(clamped.pagination.page, 3)
  assert.deepEqual(clamped.data, [sampleStudents[4]])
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