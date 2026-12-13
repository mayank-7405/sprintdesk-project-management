import { formatDate, formatDateTime } from '../utils/format'
import Comments from './Comments'
import { Badge, Modal } from './ui'

export default function IssueDetails({ type, item, onClose, onEdit, onDelete }) {
  const facts = [
    ['Project', item.project.name],
    ['Assignee', item[type.assigneeField]?.name ?? 'Unassigned'],
    [type.creatorLabel, item[type.creatorField]?.name],
    ...(type.label === 'task' ? [['Due date', formatDate(item.dueDate)]] : []),
    ['Created', formatDateTime(item.createdAt)],
    ['Updated', formatDateTime(item.updatedAt)],
  ]

  return (
    <Modal title={item.title} onClose={onClose}>
      <div className="mb-3 flex gap-2">
        <Badge value={item.status} labels={type.statuses} />
        <Badge value={item[type.levelField]} labels={type.levels} />
      </div>
      <p className="text-sm break-words whitespace-pre-wrap text-slate-700">{item.description || 'No description.'}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="text-xs text-slate-500">{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn-secondary" onClick={onEdit}>
          Edit
        </button>
        {/* The server decides who may delete and explains a refusal. */}
        <button type="button" className="btn-secondary text-red-600" onClick={onDelete}>
          Delete
        </button>
      </div>
      {type.label === 'task' && <Comments taskId={item._id} />}
    </Modal>
  )
}
