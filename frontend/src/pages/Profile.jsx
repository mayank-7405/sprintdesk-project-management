import { Field, Form, PageHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../services/api'
import { formatDate } from '../utils/format'

export default function Profile() {
  const { user, setUser, startSession } = useAuth()
  const toast = useToast()

  const saveName = async (body) => {
    const data = await api('/auth/me', { method: 'PUT', body })
    setUser(data.user)
    toast('Profile updated')
  }

  const savePassword = async (body, form) => {
    // The old token stops working, so store the new one that comes back.
    startSession(await api('/auth/password', { method: 'PUT', body }))
    form.reset()
    toast('Password changed')
  }

  return (
    <>
      <PageHeader title="Profile" subtitle={`${user.email} · Member since ${formatDate(user.createdAt)}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Form onSubmit={saveName} submitLabel="Save name" className="card space-y-4 p-5">
          <Field label="Name">
            <input name="name" className="input" required minLength={2} maxLength={60} defaultValue={user.name} />
          </Field>
        </Form>
        <Form onSubmit={savePassword} submitLabel="Change password" className="card space-y-4 p-5">
          <Field label="Current password">
            <input type="password" name="currentPassword" className="input" required autoComplete="current-password" />
          </Field>
          <Field label="New password">
            <input type="password" name="newPassword" className="input" required minLength={8} autoComplete="new-password" />
          </Field>
        </Form>
      </div>
    </>
  )
}
