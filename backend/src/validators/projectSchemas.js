import { z } from 'zod';
import { PROJECT_STATUSES } from '../utils/constants.js';
import { forUpdate, optionalDate } from './common.js';

export const createProjectSchema = z.object({
  name: z.string().trim().min(3, 'Name must be at least 3 characters').max(100),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  deadline: optionalDate,
});

export const updateProjectSchema = forUpdate(createProjectSchema);

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
});
