import { ALL_STATUSES } from '../utils/studentFilters.js'

const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'
const DEFAULT_PAGE_SIZE = 10

export function buildStudentSearchParams({ q = '', status = '', page = 1, pageSize = DEFAULT_PAGE_SIZE } = {}) {
  const params = new URLSearchParams()
  const search = q.trim()
  if (search) params.set('q', search)
  if (status && status !== ALL_STATUSES) params.set('status', status)
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))
  return params
}

async function request(path, options) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed with status ${response.status}`)
    if (payload.errors && typeof payload.errors === 'object') error.fieldErrors = payload.errors
    throw error
  }

  return payload
}

export async function fetchStudents(params, options) {
  const payload = await request(`/students?${buildStudentSearchParams(params)}`, options)
  return {
    data: payload.data ?? [],
    pagination: payload.pagination ?? { page: 1, pageSize: DEFAULT_PAGE_SIZE, total: 0, pages: 0 },
    summary: payload.summary ?? { total: 0, placed: 0, offered: 0 },
  }
}

export async function createStudent(student) {
  const payload = await request('/students', {
    method: 'POST',
    body: JSON.stringify(student),
  })
  return payload.data
}

export async function updateStudent(id, changes) {
  const payload = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(changes),
  })
  return payload.data
}
