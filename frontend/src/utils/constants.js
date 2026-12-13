// Values must match backend/src/utils/constants.js.
export const PROJECT_STATUSES = { active: 'Active', on_hold: 'On hold', completed: 'Completed' }
export const TASK_STATUSES = { todo: 'Todo', in_progress: 'In progress', completed: 'Completed' }
export const TASK_PRIORITIES = { low: 'Low', medium: 'Medium', high: 'High' }
export const BUG_STATUSES = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' }
export const BUG_SEVERITIES = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' }

export const BADGE_COLORS = {
  active: 'bg-green-50 text-green-700',
  on_hold: 'bg-amber-50 text-amber-700',
  completed: 'bg-green-50 text-green-700',
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-50 text-blue-700',
  open: 'bg-red-50 text-red-700',
  resolved: 'bg-green-50 text-green-700',
  closed: 'bg-slate-100 text-slate-600',
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
}

/** Everything that differs between the Tasks and Bugs screens. */
export const ISSUE_TYPES = {
  task: {
    endpoint: '/tasks',
    label: 'task',
    newLabel: 'New task',
    assigneeField: 'assignee',
    creatorField: 'createdBy',
    creatorLabel: 'Created by',
    statuses: TASK_STATUSES,
    levelField: 'priority',
    levelLabel: 'Priority',
    levels: TASK_PRIORITIES,
  },
  bug: {
    endpoint: '/bugs',
    label: 'bug',
    newLabel: 'Report bug',
    assigneeField: 'assignedTo',
    creatorField: 'reportedBy',
    creatorLabel: 'Reported by',
    statuses: BUG_STATUSES,
    levelField: 'severity',
    levelLabel: 'Severity',
    levels: BUG_SEVERITIES,
  },
}
