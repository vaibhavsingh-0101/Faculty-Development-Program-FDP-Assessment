const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let payload
  try {
    payload = await response.json()
  } catch {
    if (response.ok) throw new Error('The server returned an invalid JSON response')
    payload = {}
  }

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed with status ${response.status}`)
  }

  return payload
}

export async function fetchStudents({ search = '', status = '', page = 1, pageSize = 10, signal } = {}) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (search.trim()) params.set('q', search.trim())
  if (status && status !== 'All statuses') params.set('status', status)

  const payload = await request(`/students?${params}`, { signal })
  if (!Array.isArray(payload.data) || !payload.pagination) {
    throw new Error('The server returned an invalid student-list response')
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