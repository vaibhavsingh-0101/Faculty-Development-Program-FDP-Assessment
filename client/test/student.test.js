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
  assert.match(validateStudent({ name: '', email: 'a@example.edu', course: 'BCA' }), /required/i)
  assert.equal(validateStudent({ name: 'Aditi Sharma', email: 'a@example.edu', course: 'BCA' }), '')
})

test('search and status filtering work together', () => {
  assert.deepEqual(filterStudents(sampleStudents, 'SHARMA', 'Applied'), [sampleStudents[0]])
  assert.deepEqual(filterStudents(sampleStudents, 'rahul.verma@', 'All statuses'), [sampleStudents[1]])
  assert.deepEqual(filterStudents(sampleStudents, '', 'Placed'), [sampleStudents[3]])
  assert.deepEqual(filterStudents(sampleStudents, 'no match', 'All statuses'), [])
})

test('form validation rejects malformed email addresses', () => {
  assert.match(validateStudent({ name: 'Aditi', email: 'not-an-email', course: 'BCA' }), /email/i)
  assert.match(validateStudent({ name: 'Aditi', email: 'aditi@', course: 'BCA' }), /email/i)
  assert.equal(validateStudent({ name: 'Aditi', email: ' aditi@example.edu ', course: 'BCA' }), '')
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

test('student fetch forwards cancellation and rejects invalid response data', async () => {
  const originalFetch = globalThis.fetch
  const controller = new AbortController()
  let receivedSignal
  globalThis.fetch = async (_url, options) => {
    receivedSignal = options.signal
    return new Response(JSON.stringify({ success: true, data: {} }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    await assert.rejects(fetchStudents({ signal: controller.signal }), /invalid response/i)
    assert.equal(receivedSignal, controller.signal)
  } finally {
    globalThis.fetch = originalFetch
  }
})