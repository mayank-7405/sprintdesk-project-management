import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import { formatDateTime } from '../utils/format'
import { ErrorMessage, Form, Spinner } from './ui'

export default function Comments({ taskId }) {
  const { data, error, reload } = useApi(`/tasks/${taskId}/comments`)

  const add = async (body, form) => {
    await api(`/tasks/${taskId}/comments`, { method: 'POST', body })
    form.reset()
    reload()
  }

  return (
    <section className="mt-6 border-t border-slate-200 pt-4">
      <h3 className="mb-3 text-sm font-semibold">Comments</h3>
      <ErrorMessage message={error} onRetry={reload} />
      {!data && !error && <Spinner />}
      {data?.length === 0 && <p className="text-sm text-slate-500">No comments yet.</p>}
      <ul className="mb-4 space-y-3">
        {data?.map((c) => (
          <li key={c._id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
            <p className="text-xs text-slate-500">
              <span className="font-medium text-slate-700">{c.user?.name}</span> · {formatDateTime(c.createdAt)}
            </p>
            <p className="mt-1 break-words whitespace-pre-wrap">{c.text}</p>
          </li>
        ))}
      </ul>
      <Form onSubmit={add} submitLabel="Add comment" className="space-y-2">
        <textarea name="text" aria-label="Comment" className="input" rows={2} required maxLength={2000} placeholder="Write a comment" />
      </Form>
    </section>
  )
}
