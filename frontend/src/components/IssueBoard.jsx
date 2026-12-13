import { useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useApi } from '../hooks/useApi'
import { useIssueDialogs } from '../hooks/useIssueDialogs'
import { api } from '../services/api'
import { formatDate, isOverdue } from '../utils/format'
import { Badge, EmptyState, ErrorMessage, Options, Spinner } from './ui'

/** Searchable, filterable, paged list of tasks or bugs, optionally limited to one project. */
export default function IssueBoard({ type, projectId, onChanged }) {
  const toast = useToast()
  const [filters, setFilters] = useState({ search: '', status: '', [type.levelField]: '', [type.assigneeField]: '', project: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data: projects } = useApi('/projects')

  const change = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }))
    setPage(1)
  }

  // Wait for a pause in typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => change('search', search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  const params = new URLSearchParams({ page, limit: 20 })
  for (const [key, value] of Object.entries({ ...filters, ...(projectId && { project: projectId }) })) {
    if (value) params.set(key, value)
  }
  const { data, error, loading, reload } = useApi(`${type.endpoint}?${params}`)

  const changed = () => {
    reload()
    onChanged?.()
  }
  const dialogs = useIssueDialogs(type, changed, projectId)
  const filtered = Object.values(filters).some(Boolean)

  const setStatus = async (item, status) => {
    try {
      await api(`${type.endpoint}/${item._id}`, { method: 'PUT', body: { status } })
      toast('Status updated')
      changed()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const select = (name, label, options, extra) => (
    <select aria-label={label} className="input sm:w-auto" value={filters[name]} onChange={(e) => change(name, e.target.value)}>
      <option value="">{label}: all</option>
      {extra}
      {options && <Options items={options} />}
    </select>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <input type="search" aria-label="Search by title" placeholder="Search by title" className="input sm:w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
        {!projectId &&
          select('project', 'Project', null, projects?.map((p) => <option key={p._id} value={p._id}>{p.name}</option>))}
        {select('status', 'Status', type.statuses)}
        {select(type.levelField, type.levelLabel, type.levels)}
        {select(type.assigneeField, 'Assignee', null, <option value="me">Assigned to me</option>)}
        <button type="button" className="btn-primary sm:ml-auto" onClick={dialogs.create}>
          + {type.newLabel}
        </button>
      </div>

      <ErrorMessage message={error} onRetry={reload} />
      {!data && !error && <Spinner />}
      {data?.items.length === 0 && (
        <EmptyState title={filtered ? 'Nothing matches' : `No ${type.label}s yet`}>
          {filtered ? 'Change or clear the filters to see more.' : `Use "${type.newLabel}" to add the first one.`}
        </EmptyState>
      )}

      {data?.items.length > 0 && (
        <ul className={`card divide-y divide-slate-100 ${loading ? 'opacity-60' : ''}`}>
          {data.items.map((item) => (
            <li key={item._id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:gap-4">
              <button type="button" onClick={() => dialogs.view(item)} className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium hover:text-brand-700">{item.title}</span>
                <span className="block truncate text-xs text-slate-500">
                  {item.project.name} · {item[type.assigneeField]?.name ?? 'Unassigned'}
                  {item.dueDate && (
                    <span className={isOverdue(item) ? 'font-medium text-red-600' : ''}> · Due {formatDate(item.dueDate)}</span>
                  )}
                </span>
              </button>
              <div className="flex items-center gap-3">
                <Badge value={item[type.levelField]} labels={type.levels} />
                <select aria-label={`Status of ${item.title}`} className="input w-36" value={item.status} onChange={(e) => setStatus(item, e.target.value)}>
                  <Options items={type.statuses} />
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data?.pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button type="button" className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {data.pages}
          </span>
          <button type="button" className="btn-secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
      {dialogs.element}
    </div>
  )
}
