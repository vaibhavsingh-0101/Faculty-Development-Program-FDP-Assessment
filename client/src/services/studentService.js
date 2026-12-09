const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'

async function request(path, options) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed with status ${response.status}`)
  }

  return payload.data
}

export async function fetchStudents({ search = '', status = '', page = 1, limit = 10, signal } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (search.trim()) params.set('q', search.trim())
  if (status && status !== 'All statuses') params.set('status', status)
  const response = await fetch(`${apiBaseUrl}/students?${params}`, {
    headers: { 'Content-Type': 'application/json' }, signal,
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok || payload.success === false) throw new Error(payload.message || `Request failed with status ${response.status}`)
  return { records: payload.data, pagination: payload.pagination }
}

export async function createStudent(student) {
  return request('/students', {
    method: 'POST',
    body: JSON.stringify(student),
  })
}

export async function updateStudent(id, student) {
  return request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(student),
  })
}
