import { Bug } from '../models/Bug.js';
import { bugQuerySchema } from '../validators/issueSchemas.js';
import { createIssueController } from './issueController.js';

export const bugs = createIssueController({
  Model: Bug,
  kind: 'bug',
  creatorField: 'reportedBy',
  assigneeField: 'assignedTo',
  querySchema: bugQuerySchema,
  createdAction: ['bug_reported', 'reported bug'],
  statusAction: (status) =>
    status === 'resolved'
      ? ['bug_resolved', 'resolved bug']
      : ['bug_status', `marked as ${status.replace('_', ' ')}:`],
});
