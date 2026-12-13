import { formatDateTime } from '../utils/format'

export default function ActivityList({ items }) {
  if (!items.length) return <p className="text-sm text-slate-500">No activity yet.</p>
  return (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a._id} className="flex gap-3 text-sm">
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-600" />
          <div className="min-w-0">
            <p className="break-words">
              <span className="font-medium">{a.user?.name}</span> {a.description}
            </p>
            <p className="text-xs text-slate-500">{formatDateTime(a.createdAt)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
