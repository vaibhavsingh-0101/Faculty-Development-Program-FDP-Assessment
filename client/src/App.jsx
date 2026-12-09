import { useEffect, useState } from 'react'
import StudentForm from './components/StudentForm.jsx'
import StudentTable from './components/StudentTable.jsx'
import { sampleStudents } from './data/sampleStudents.js'
import { createStudent, fetchStudents, updateStudent } from './services/studentService.js'
import { ALL_STATUSES, filterStudents, paginateStudents } from './utils/studentFilters.js'
import { PLACEMENT_STATUSES } from './utils/studentValidation.js'
import './App.css'

const PAGE_SIZE = 10

function App() {
  const [apiStudents, setApiStudents] = useState([])
  const [previewStudents, setPreviewStudents] = useState(sampleStudents)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, pageSize: PAGE_SIZE, total: 0, pages: 0 })
  const [summary, setSummary] = useState({ total: 0, placed: 0, offered: 0 })
  const [source, setSource] = useState('api')
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (source !== 'api' || query.trim() !== debouncedQuery.trim()) return undefined

    const controller = new AbortController()
    let active = true

    fetchStudents(
      { q: debouncedQuery, status: statusFilter, page, pageSize: PAGE_SIZE },
      { signal: controller.signal },
    )
      .then((result) => {
        if (!active) return
        setApiStudents(result.data)
        setPagination(result.pagination)
        setSummary(result.summary)
        setError('')
        setLoading(false)
        if (result.pagination.pages > 0 && page > result.pagination.pages) {
          setPage(result.pagination.pages)
        } else if (result.pagination.pages === 0 && page !== 1) {
          setPage(1)
        }
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        setError(requestError.message)
        setApiStudents([])
        setPagination({ page: 1, pageSize: PAGE_SIZE, total: 0, pages: 0 })
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [source, refreshKey, debouncedQuery, statusFilter, page, query])

  const previewFiltered = filterStudents(previewStudents, query, statusFilter)
  const previewPage = paginateStudents(previewFiltered, page, PAGE_SIZE)
  const visibleStudents = source === 'preview' ? previewPage.data : apiStudents
  const activePagination = source === 'preview' ? previewPage.pagination : pagination
  const hasFilters = Boolean(query.trim()) || statusFilter !== ALL_STATUSES
  const totalStudents = source === 'preview' ? previewStudents.length : summary.total
  const placedCount = source === 'preview'
    ? previewStudents.filter((student) => student.status === 'Placed').length
    : summary.placed
  const offeredCount = source === 'preview'
    ? previewStudents.filter((student) => student.status === 'Offered').length
    : summary.offered
  const pageCount = Math.max(activePagination.pages, 1)

  function openCreateForm() {
    setEditingStudent(null)
    setFormOpen(true)
    setNotice('')
  }

  function openEditForm(student) {
    setEditingStudent(student)
    setFormOpen(true)
    setNotice('')
  }

  function selectSource(nextSource) {
    setSource(nextSource)
    setPage(1)
    setError('')
    if (nextSource === 'api') setLoading(true)
  }

  function retryLoading() {
    setError('')
    setLoading(true)
    setRefreshKey((key) => key + 1)
  }

  function goToPreviousPage() {
    const nextPage = Math.max(1, activePagination.page - 1)
    if (nextPage === page) return
    if (source === 'api') setLoading(true)
    setPage(nextPage)
  }

  function goToNextPage() {
    if (activePagination.pages === 0) return
    const nextPage = Math.min(activePagination.pages, activePagination.page + 1)
    if (nextPage === page) return
    if (source === 'api') setLoading(true)
    setPage(nextPage)
  }

  function updateQuery(value) {
    setQuery(value)
    setPage(1)
    if (source === 'api') setLoading(true)
  }

  function updateStatus(value) {
    setStatusFilter(value)
    setPage(1)
    if (source === 'api') setLoading(true)
  }

  function clearFilters() {
    setQuery('')
    setStatusFilter(ALL_STATUSES)
    setPage(1)
    if (source === 'api') setLoading(true)
  }

  function savePreviewStudent(values) {
    if (editingStudent) {
      const updated = { ...editingStudent, ...values }
      setPreviewStudents((current) => current.map((item) => (item._id === updated._id ? updated : item)))
      return updated
    }

    const created = { ...values, _id: crypto.randomUUID() }
    setPreviewStudents((current) => [created, ...current])
    return created
  }

  async function handleSave(values) {
    const wasEditing = Boolean(editingStudent)
    const saved = source === 'preview'
      ? savePreviewStudent(values)
      : await (editingStudent
        ? updateStudent(editingStudent._id, values)
        : createStudent(values))

    setFormOpen(false)
    setEditingStudent(null)
    setNotice(wasEditing ? `${saved.name}'s record was updated.` : `${saved.name} was added to the directory.`)
    if (source === 'api') {
      setLoading(true)
      setPage(1)
      setRefreshKey((key) => key + 1)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main" aria-label="Campus records home">
          <span className="brand-mark" aria-hidden="true">CR</span>
          <span>Campus records</span>
        </a>
        <div className="topbar-meta">
          <span className="term-label">PLACEMENT CELL <i /></span>
          <span className="term-name">2025–26</span>
        </div>
      </header>

      <section className="page-content" id="main">
        <div className="page-heading">
          <div>
            <p className="eyebrow">STUDENT OUTCOMES / OVERVIEW</p>
            <h1>Campus placement records</h1>
            <p className="heading-copy">A clear view of every student's next step.</p>
          </div>
          <button className="primary-button" type="button" onClick={openCreateForm}>
            <span aria-hidden="true">+</span> Add student
          </button>
        </div>

        <section className="summary-grid" aria-label="Placement summary">
          <article className="summary-item summary-total">
            <span className="summary-label">TOTAL STUDENTS</span>
            <strong>{totalStudents}</strong>
            <span className="summary-foot">In the current view</span>
          </article>
          <article className="summary-item">
            <span className="summary-label">PLACED</span>
            <strong>{placedCount}</strong>
            <span className="summary-foot">Offer accepted</span>
          </article>
          <article className="summary-item">
            <span className="summary-label">OFFERS</span>
            <strong>{offeredCount}</strong>
            <span className="summary-foot">Awaiting decision</span>
          </article>
          <article className="summary-aside">
            <span className="aside-symbol" aria-hidden="true">↗</span>
            <span>Spring placement<br />cycle</span>
            <small>RECORDS UPDATED AS THEY PROGRESS</small>
          </article>
        </section>

        <section className="records-section" aria-labelledby="records-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DIRECTORY</p>
              <h2 id="records-title">Student records <span>{totalStudents}</span></h2>
            </div>
            <div className="source-switch" aria-label="Records source">
              <button
                type="button"
                className={source === 'api' ? 'selected' : ''}
                aria-pressed={source === 'api'}
                onClick={() => selectSource('api')}
              >API data</button>
              <button
                type="button"
                className={source === 'preview' ? 'selected' : ''}
                aria-pressed={source === 'preview'}
                onClick={() => selectSource('preview')}
              >Sample preview</button>
            </div>
          </div>

          {notice && <p className="notice-message" role="status">{notice}</p>}

          <div className="table-toolbar">
            <label className="search-field">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <span className="sr-only">Search students by name or email</span>
              <input
                type="search"
                value={query}
                placeholder="Search name or email"
                onChange={(event) => updateQuery(event.target.value)}
              />
              {query && <button type="button" aria-label="Clear search" onClick={() => updateQuery('')}>×</button>}
            </label>

            <label className="filter-field">
              <span className="sr-only">Filter by placement status</span>
              <select value={statusFilter} onChange={(event) => updateStatus(event.target.value)}>
                <option>{ALL_STATUSES}</option>
                {PLACEMENT_STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            {hasFilters && (
              <button className="text-button clear-filters" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
            <span className="record-count">{activePagination.total} RECORDS</span>
          </div>

          {error && source === 'api' && (
            <div className="state-panel error-panel" role="alert">
              <strong>Records could not be loaded</strong>
              <p>{error}</p>
              <button className="secondary-button" type="button" onClick={retryLoading}>Try again</button>
            </div>
          )}
          {!error && loading && source === 'api' && <div className="state-panel" role="status">Loading student records…</div>}
          {(source === 'preview' || (!error && !loading)) && (
            <StudentTable
              students={visibleStudents}
              hasFilters={hasFilters}
              onEdit={openEditForm}
            />
          )}

          {(source === 'preview' || !error) && (
            <div className="pager" aria-label="Student records pagination">
              <button type="button" onClick={goToPreviousPage} disabled={(source === 'api' && loading) || activePagination.page <= 1}>
                Prev
              </button>
              <span>Page {activePagination.page} of {pageCount}</span>
              <button
                type="button"
                onClick={goToNextPage}
                disabled={(source === 'api' && loading) || activePagination.pages === 0 || activePagination.page >= activePagination.pages}
              >
                Next
              </button>
            </div>
          )}
          <div className="table-footer">
            <span>PLACEMENT OFFICE <i /></span>
            <span>{source === 'preview' ? 'SAMPLE DATA' : 'LIVE RECORDS'}</span>
          </div>
        </section>


      </section>

      <footer className="page-footer">
        <span>Campus placement office</span>
        <span>INTERNAL RECORDS · {new Date().getFullYear()}</span>
      </footer>

      {formOpen && (
        <StudentForm
          student={editingStudent}
          existingStudents={source === 'preview' ? previewStudents : apiStudents}
          onClose={() => { setFormOpen(false); setEditingStudent(null) }}
          onSubmit={handleSave}
        />
      )}
    </main>
  )
}

export default App
