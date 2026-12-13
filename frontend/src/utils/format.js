// Due dates are stored as midnight UTC, so format them in UTC to keep the same day everywhere.
export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : 'No date'

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export const toDateInput = (value) => (value ? value.slice(0, 10) : '')

export const isOverdue = (task) =>
  Boolean(task.dueDate) && task.status !== 'completed' && task.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10)
