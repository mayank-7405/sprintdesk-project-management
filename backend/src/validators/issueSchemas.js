// Schemas for the two kinds of work item: tasks and bugs.
import { z } from 'zod';
import { BUG_SEVERITIES, BUG_STATUSES, TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants.js';
import { description, forUpdate, objectId, optionalDate, optionalUser, pageQuery, title } from './common.js';

const taskFields = z.object({
  title,
  description,
  assignee: optionalUser,
  priority: z.enum(TASK_PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  dueDate: optionalDate,
});

const bugFields = z.object({
  title,
  description,
  assignedTo: optionalUser,
  severity: z.enum(BUG_SEVERITIES).optional(),
  status: z.enum(BUG_STATUSES).optional(),
});

const userFilter = z.union([objectId, z.literal('me')]).optional();

// `project` is only accepted on create: items cannot be moved between projects.
export const createTaskSchema = taskFields.extend({ project: objectId });
export const updateTaskSchema = forUpdate(taskFields);
export const taskQuerySchema = z.object({
  ...pageQuery,
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  assignee: userFilter,
});

export const createBugSchema = bugFields.extend({ project: objectId });
export const updateBugSchema = forUpdate(bugFields);
export const bugQuerySchema = z.object({
  ...pageQuery,
  status: z.enum(BUG_STATUSES).optional(),
  severity: z.enum(BUG_SEVERITIES).optional(),
  assignedTo: userFilter,
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, 'Write a comment first').max(2000),
});
