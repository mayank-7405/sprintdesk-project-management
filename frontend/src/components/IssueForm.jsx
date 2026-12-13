import { useState } from 'react'
import { useToast } from '../context/ToastContext'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { toDateInput } from '../utils/format'
import { ErrorMessage, Field, Form, Modal, Options, Spinner } from './ui'

/** Create or edit a task or a bug. The assignee list follows the chosen project. */
export default function IssueForm({ type, item, projectId, onClose, onSaved }) {
  const toast = useToast()
  const { data: projects, error } = useApi('/projects')
  const [selected, setSelected] = useState(item?.project._id ?? projectId ?? '')

  const project = projects?.find((p) => p._id === selected) ?? (!selected ? projects?.[0] : undefined)
  const title = item ? `Edit ${type.label}` : type.newLabel

  const save = async (body) => {
    const path = item ? `${type.endpoint}/${item._id}` : type.endpoint
    await api(path, { method: item ? 'PUT' : 'POST', body: item ? body : { ...body, project: project._id } })
    toast(`${type.label === 'bug' ? 'Bug' : 'Task'} saved`)
    onSaved()
  }

  return (
    <Modal title={title} onClose={onClose}>
      <ErrorMessage message={error} />
      {!projects && !error && <Spinner />}
      {projects?.length === 0 && <p className="text-sm text-slate-600">Create a project first, then add work to it.</p>}
      {project && (
        <Form onSubmit={save} submitLabel={item ? 'Save changes' : title}>
          <Field label="Project">
            <select className="input" value={project._id} onChange={(e) => setSelected(e.target.value)} disabled={Boolean(item)}>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Title">
            <input name="title" className="input" required minLength={3} maxLength={150} defaultValue={item?.title} />
          </Field>
          <Field label="Description">
            <textarea name="description" className="input" rows={4} maxLength={5000} defaultValue={item?.description} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Assignee">
              <select name={type.assigneeField} className="input" key={project._id} defaultValue={item?.[type.assigneeField]?._id ?? ''}>
                <option value="">Unassigned</option>
                {project.members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={type.levelLabel}>
              <select name={type.levelField} className="input" defaultValue={item?.[type.levelField] ?? 'medium'}>
                <Options items={type.levels} />
              </select>
            </Field>
            <Field label="Status">
              <select name="status" className="input" defaultValue={item?.status ?? Object.keys(type.statuses)[0]}>
                <Options items={type.statuses} />
              </select>
            </Field>
            {type.label === 'task' && (
              <Field label="Due date">
                <input type="date" name="dueDate" className="input" defaultValue={toDateInput(item?.dueDate)} />
              </Field>
            )}
          </div>
        </Form>
      )}
    </Modal>
  )
}
