const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed with status ${response.status}`)
    error.fieldErrors = payload.errors
    throw error
  }

  if (!payload || payload.success !== true || !('data' in payload)) {
    throw new Error('The server returned an unexpected response')
  }

  return payload
}

export async function fetchStudents({ q = '', status = '', page = 1, limit = 10 } = {}, options = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (q.trim()) params.set('q', q.trim())
  if (status) params.set('status', status)

  const payload = await request(`/students?${params}`, options)
  if (!Array.isArray(payload.data) || !payload.pagination) {
    throw new Error('The server returned an unexpected student list')
  }
  return { records: payload.data, pagination: payload.pagination }
}

export async function createStudent(student) {
  const payload = await request('/students', {
    method: 'POST',
    body: JSON.stringify(student),
  })
  return payload.data
}

export async function updateStudent(id, student) {
  const payload = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(student),
  })
  return payload.data
}