import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ActivityList from '../components/ActivityList'
import IssueBoard from '../components/IssueBoard'
import ProjectForm from '../components/ProjectForm'
import { Badge, ConfirmModal, ErrorMessage, Form, PageHeader, ProgressBar, Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { ISSUE_TYPES, PROJECT_STATUSES } from '../utils/constants'
import { formatDate } from '../utils/format'

const TABS = ['Tasks', 'Bugs', 'Members', 'Activity']

export default function ProjectDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { data: project, error, reload } = useApi(`/projects/${id}`)
  const [tab, setTab] = useState('Tasks')
  const [dialog, setDialog] = useState(null) // 'edit' | 'delete' | member object

  if (!project || project._id !== id) {
    if (!error) return <Spinner />
    return (
      <>
        <ErrorMessage message={error} onRetry={reload} />
        <Link to="/projects" className="btn-link mt-4 inline-block">Back to projects</Link>
      </>
    )
  }

  const isOwner = project.owner._id === user._id
  const close = () => setDialog(null)

  const run = async (action, message, after) => {
    try {
      await action()
      toast(message)
      close()
      after()
    } catch (e) {
      toast(e.message, 'error')
      close()
    }
  }

  const addMember = async (body, form) => {
    await api(`/projects/${id}/members`, { method: 'POST', body })
    form.reset()
    toast('Member added')
    reload()
  }

  return (
    <>
      <Link to="/projects" className="btn-link">← Projects</Link>
      <div className="mt-2">
        <PageHeader title={project.name} subtitle={`Owner: ${project.owner.name} · Created ${formatDate(project.createdAt)} · Deadline ${formatDate(project.deadline)}`}>
          {isOwner && (
            <>
              <button type="button" className="btn-secondary" onClick={() => setDialog('edit')}>Edit</button>
              <button type="button" className="btn-secondary text-red-600" onClick={() => setDialog('delete')}>Delete</button>
            </>
          )}
        </PageHeader>
      </div>

      <section className="card mb-6 space-y-3 p-5">
        <Badge value={project.status} labels={PROJECT_STATUSES} />
        <p className="text-sm break-words whitespace-pre-wrap text-slate-700">{project.description || 'No description.'}</p>
        <ProgressBar value={project.progress} />
        <p className="text-xs text-slate-500">{project.completedCount} of {project.taskCount} tasks completed</p>
      </section>

      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === name}
            onClick={() => setTab(name)}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === name ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'}`}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === 'Tasks' && <IssueBoard key="task" type={ISSUE_TYPES.task} projectId={id} onChanged={reload} />}
      {tab === 'Bugs' && <IssueBoard key="bug" type={ISSUE_TYPES.bug} projectId={id} />}
      {tab === 'Activity' && <Activity projectId={id} />}
      {tab === 'Members' && (
        <div className="space-y-4">
          {isOwner && (
            <Form onSubmit={addMember} submitLabel="Add member" className="card space-y-3 p-4">
              <input type="email" name="email" required aria-label="Member email" placeholder="Email of a registered user" className="input" />
            </Form>
          )}
          <ul className="card divide-y divide-slate-100">
            {project.members.map((m) => (
              <li key={m._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="truncate text-xs text-slate-500">{m.email}</p>
                </div>
                {m._id === project.owner._id ? (
                  <span className="text-xs font-medium text-slate-500">Owner</span>
                ) : (
                  isOwner && (
                    <button type="button" className="btn-link text-red-600" onClick={() => setDialog(m)}>Remove</button>
                  )
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {dialog === 'edit' && <ProjectForm project={project} onClose={close} onSaved={() => { close(); reload() }} />}
      {dialog === 'delete' && (
        <ConfirmModal
          title="Delete project?"
          message={`"${project.name}" and all its tasks, bugs, comments and history will be removed permanently.`}
          onClose={close}
          onConfirm={() => run(() => api(`/projects/${id}`, { method: 'DELETE' }), 'Project deleted', () => navigate('/projects'))}
        />
      )}
      {dialog?._id && (
        <ConfirmModal
          title="Remove member?"
          message={`${dialog.name} will lose access and their assignments will be cleared.`}
          confirmLabel="Remove"
          onClose={close}
          onConfirm={() => run(() => api(`/projects/${id}/members/${dialog._id}`, { method: 'DELETE' }), 'Member removed', reload)}
        />
      )}
    </>
  )
}

function Activity({ projectId }) {
  const { data, error, reload } = useApi(`/projects/${projectId}/activity`)
  return (
    <div className="card p-5">
      <ErrorMessage message={error} onRetry={reload} />
      {data ? <ActivityList items={data} /> : !error && <Spinner />}
    </div>
  )
}
