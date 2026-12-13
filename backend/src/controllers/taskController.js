import { Comment } from '../models/Comment.js';
import { Task } from '../models/Task.js';
import { taskQuerySchema } from '../validators/issueSchemas.js';
import { createIssueController } from './issueController.js';

export const tasks = createIssueController({
  Model: Task,
  kind: 'task',
  creatorField: 'createdBy',
  assigneeField: 'assignee',
  querySchema: taskQuerySchema,
  createdAction: ['task_created', 'created task'],
  statusAction: (status) => ['task_status', `moved to ${status.replace('_', ' ')}:`],
  onDelete: (task) => Comment.deleteMany({ task: task._id }),
});

export async function listComments(req, res) {
  const { item } = await tasks.findForUser(req.params.id, req.user._id);
  const data = await Comment.find({ task: item._id }).sort({ createdAt: 1 }).populate('user', 'name');
  res.json({ success: true, data });
}

export async function addComment(req, res) {
  const { item } = await tasks.findForUser(req.params.id, req.user._id);
  const comment = await Comment.create({ task: item._id, user: req.user._id, text: req.body.text });
  await comment.populate('user', 'name');
  res.status(201).json({ success: true, data: comment });
}
