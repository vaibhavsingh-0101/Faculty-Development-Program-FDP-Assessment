const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams()

  if (params.q && params.q.trim()) {
    searchParams.set('q', params.q.trim())
  }

  if (params.status && params.status !== 'All statuses') {
    searchParams.set('status', params.status)
  }

  if (params.page) {
    searchParams.set('page', params.page)
  }

  if (params.limit) {
    searchParams.set('limit', params.limit)
  }

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

async function requestPayload(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || `Request failed with status ${response.status}`)
  }

  return payload
}

export async function fetchStudents(params = {}, options = {}) {
  const query = buildQueryString(params)
  const payload = await requestPayload(`/students${query}`, { signal: options.signal })
  return payload.data
}

export async function fetchStudentsPage(params = {}, options = {}) {
  const query = buildQueryString(params)
  const payload = await requestPayload(`/students${query}`, { signal: options.signal })
  return {
    data: payload.data || [],
    pagination: payload.pagination || null,
  }
}

export async function createStudent(student) {
  const payload = await requestPayload('/students', {
    method: 'POST',
    body: JSON.stringify(student),
  })
  return payload.data
}

export async function updateStudent(id, student) {
  const payload = await requestPayload(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(student),
  })
  return payload.data
}
