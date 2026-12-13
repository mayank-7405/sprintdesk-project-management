import { useState } from 'react'
import { Badge, ErrorMessage, Options, PageHeader, Spinner } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useApi } from '../hooks/useApi'
import { useIssueDialogs } from '../hooks/useIssueDialogs'
import { api } from '../services/api'
import { ISSUE_TYPES, TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants'
import { formatDate, isOverdue } from '../utils/format'

export default function Kanban() {
  const toast = useToast()
  const [project, setProject] = useState('')
  const [over, setOver] = useState('') // column under the dragged card
  const { data: projects } = useApi('/projects')
  const { data, error, reload } = useApi(`/tasks?limit=200${project && `&project=${project}`}`)
  const dialogs = useIssueDialogs(ISSUE_TYPES.task, reload, project)

  const move = async (taskId, status) => {
    if (data.items.find((t) => t._id === taskId)?.status === status) return
    try {
      await api(`/tasks/${taskId}`, { method: 'PUT', body: { status } })
      reload()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const drop = (event, status) => {
    event.preventDefault()
    setOver('')
    move(event.dataTransfer.getData('text/plain'), status)
  }

  return (
    <>
      <PageHeader title="Kanban board" subtitle="Drag a card, or use its menu, to change status.">
        <select aria-label="Project" className="input w-auto" value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">All projects</option>
          {projects?.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <button type="button" className="btn-primary" onClick={dialogs.create}>+ New task</button>
      </PageHeader>

      <ErrorMessage message={error} onRetry={reload} />
      {!data && !error && <Spinner />}
      {data?.total > data?.items.length && (
        <p className="mb-3 text-sm text-amber-700">Showing the newest {data.items.length} of {data.total} tasks. Pick a project to narrow the list.</p>
      )}
      {data && (
        <div className="grid gap-4 md:grid-cols-3">
          {Object.entries(TASK_STATUSES).map(([status, label]) => {
            const cards = data.items.filter((t) => t.status === status)
            return (
              <section
                key={status}
                aria-label={label}
                onDragOver={(e) => { e.preventDefault(); setOver(status) }}
                onDragLeave={() => setOver('')}
                onDrop={(e) => drop(e, status)}
                className={`rounded-xl p-3 ${over === status ? 'bg-brand-100' : 'bg-slate-100'}`}
              >
                <h2 className="mb-3 flex justify-between text-sm font-semibold">
                  {label} <span className="text-slate-500">{cards.length}</span>
                </h2>
                <ul className="min-h-24 space-y-2">
                  {cards.map((task) => (
                    <li
                      key={task._id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', task._id)}
                      className="card cursor-grab p-3"
                    >
                      <button type="button" onClick={() => dialogs.view(task)} className="block w-full text-left text-sm font-medium break-words hover:text-brand-700">
                        {task.title}
                      </button>
                      <p className="mt-1 truncate text-xs text-slate-500">{task.project.name} · {task.assignee?.name ?? 'Unassigned'}</p>
                      <p className={`text-xs ${isOverdue(task) ? 'font-medium text-red-600' : 'text-slate-500'}`}>
                        {task.dueDate ? `Due ${formatDate(task.dueDate)}` : 'No due date'}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <Badge value={task.priority} labels={TASK_PRIORITIES} />
                        <select aria-label={`Move ${task.title}`} className="input w-auto py-1 text-xs" value={task.status} onChange={(e) => move(task._id, e.target.value)}>
                          <Options items={TASK_STATUSES} />
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
      {dialogs.element}
    </>
  )
}
