// Every "is this user allowed?" rule lives here, so controllers cannot drift apart.
import { Project } from '../models/Project.js';
import { AppError } from './AppError.js';

export const isOwner = (project, userId) => String(project.owner) === String(userId);
export const isMember = (project, userId) => project.members.some((id) => String(id) === String(userId));

/**
 * Loads a project the user belongs to. Non-members get the same 404 as a missing
 * project, so nobody can discover which ids exist.
 */
export async function findProjectForUser(projectId, userId, { ownerOnly = false } = {}) {
  const project = await Project.findById(projectId);
  if (!project || !isMember(project, userId)) throw new AppError(404, 'Project not found');
  if (ownerOnly && !isOwner(project, userId)) {
    throw new AppError(403, 'Only the project owner can do this');
  }
  return project;
}

export async function memberProjectIds(userId) {
  const projects = await Project.find({ members: userId }).select('_id');
  return projects.map((p) => p._id);
}
