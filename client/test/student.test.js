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
  assert.deepEqual(validateStudent({}), {
    name: 'Student name is required.',
    email: 'Email address is required.',
    course: 'Course is required.',
    status: 'Choose a valid placement status.',
  })
  assert.deepEqual(validateStudent({ name: '', email: 'a@example.edu', course: 'BCA', status: 'Applied' }), {
    name: 'Student name is required.',
  })
  assert.deepEqual(validateStudent({ name: 'Aditi Sharma', email: 'a@example.edu', course: 'BCA', status: 'Applied' }), {})
})

test('search and status filtering work together without case sensitivity', () => {
  assert.deepEqual(filterStudents(sampleStudents, 'SHARMA', 'Applied'), [sampleStudents[0]])
  assert.deepEqual(filterStudents(sampleStudents, 'RAHUL.VERMA@EXAMPLE.EDU', 'Interview'), [sampleStudents[1]])
  assert.deepEqual(filterStudents(sampleStudents, '', 'Placed'), [sampleStudents[3]])
})

test('form validation reports malformed email and missing status by field', () => {
  assert.deepEqual(validateStudent({ name: 'Aditi', email: 'not-an-email', course: 'BCA', status: '' }), {
    email: 'Enter a valid email address.',
    status: 'Choose a valid placement status.',
  })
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