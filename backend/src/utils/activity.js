import { Activity } from '../models/Activity.js';

export const logActivity = (req, projectId, action, description, relatedEntity) =>
  Activity.create({ project: projectId, user: req.user._id, action, description, relatedEntity });
