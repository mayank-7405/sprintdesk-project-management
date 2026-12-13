import { Activity } from '../models/Activity.js';
import { Bug } from '../models/Bug.js';
import { Comment } from '../models/Comment.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { findProjectForUser, isMember, isOwner } from '../utils/access.js';
import { logActivity } from '../utils/activity.js';
import { AppError } from '../utils/AppError.js';
import { withProgress } from '../utils/progress.js';

const PEOPLE = [
  { path: 'owner', select: 'name email' },
  { path: 'members', select: 'name email' },
];

async function sendProject(res, project, status = 200) {
  await project.populate(PEOPLE);
  const [data] = await withProgress([project]);
  res.status(status).json({ success: true, data });
}

export async function listProjects(req, res) {
  const projects = await Project.find({ members: req.user._id }).sort({ createdAt: -1 }).populate(PEOPLE);
  res.json({ success: true, data: await withProgress(projects) });
}

export async function createProject(req, res) {
  const project = await Project.create({ ...req.body, owner: req.user._id, members: [req.user._id] });
  await logActivity(req, project._id, 'project_created', `created project "${project.name}"`);
  await sendProject(res, project, 201);
}

export async function getProject(req, res) {
  await sendProject(res, await findProjectForUser(req.params.id, req.user._id));
}

export async function updateProject(req, res) {
  const project = await findProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  project.set(req.body);
  await project.save();
  await logActivity(req, project._id, 'project_updated', `updated project "${project.name}"`);
  await sendProject(res, project);
}

export async function deleteProject(req, res) {
  const project = await findProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  const tasks = await Task.find({ project: project._id }).select('_id');

  // Children first and the project last: if this fails midway, deleting can be retried.
  await Comment.deleteMany({ task: { $in: tasks.map((t) => t._id) } });
  await Task.deleteMany({ project: project._id });
  await Bug.deleteMany({ project: project._id });
  await Activity.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({ success: true, data: null });
}

export async function addMember(req, res) {
  const project = await findProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError(404, 'No account uses that email. Ask them to register first');
  if (isMember(project, user._id)) throw new AppError(409, 'That person is already a member');

  project.members.push(user._id);
  await project.save();
  await logActivity(req, project._id, 'member_added', `added ${user.name} to "${project.name}"`);
  await sendProject(res, project, 201);
}

export async function removeMember(req, res) {
  const project = await findProjectForUser(req.params.id, req.user._id, { ownerOnly: true });
  const { userId } = req.params;
  if (isOwner(project, userId)) throw new AppError(400, 'The owner cannot be removed');
  if (!isMember(project, userId)) throw new AppError(404, 'That person is not a member');

  project.members.pull(userId);
  await project.save();
  // A non-member must not stay responsible for work they can no longer see.
  await Task.updateMany({ project: project._id, assignee: userId }, { assignee: null });
  await Bug.updateMany({ project: project._id, assignedTo: userId }, { assignedTo: null });
  await logActivity(req, project._id, 'member_removed', `removed a member from "${project.name}"`);
  await sendProject(res, project);
}

export async function getProjectActivity(req, res) {
  const project = await findProjectForUser(req.params.id, req.user._id);
  const data = await Activity.find({ project: project._id })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate('user', 'name');
  res.json({ success: true, data });
}
