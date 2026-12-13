import { useToast } from '../context/ToastContext'
import { api } from '../services/api'
import { PROJECT_STATUSES } from '../utils/constants'
import { toDateInput } from '../utils/format'
import { Field, Form, Modal, Options } from './ui'

export default function ProjectForm({ project, onClose, onSaved }) {
  const toast = useToast()

  const save = async (body) => {
    const saved = await api(project ? `/projects/${project._id}` : '/projects', { method: project ? 'PUT' : 'POST', body })
    toast(project ? 'Project updated' : 'Project created')
    onSaved(saved)
  }

  return (
    <Modal title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <Form onSubmit={save} submitLabel={project ? 'Save changes' : 'Create project'}>
        <Field label="Name">
          <input name="name" className="input" required minLength={3} maxLength={100} defaultValue={project?.name} />
        </Field>
        <Field label="Description">
          <textarea name="description" className="input" rows={3} maxLength={2000} defaultValue={project?.description} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            <select name="status" className="input" defaultValue={project?.status ?? 'active'}>
              <Options items={PROJECT_STATUSES} />
            </select>
          </Field>
          <Field label="Deadline">
            <input type="date" name="deadline" className="input" defaultValue={toDateInput(project?.deadline)} />
          </Field>
        </div>
      </Form>
    </Modal>
  )
}
