import { Project } from '../models/Project.js';
import { User } from '../models/User.js';

/** Everyone who shares at least one project with the current user. */
export async function getTeam(req, res) {
  const projects = await Project.find({ members: req.user._id }).select('name owner members');
  const ids = [...new Set(projects.flatMap((p) => p.members.map(String)))];
  const users = await User.find({ _id: { $in: ids } }).sort({ name: 1 });

  const data = users.map((user) => ({
    ...user.toJSON(),
    projects: projects
      .filter((p) => p.members.some((id) => String(id) === String(user._id)))
      .map((p) => ({ _id: p._id, name: p.name, isOwner: String(p.owner) === String(user._id) })),
  }));
  res.json({ success: true, data });
}
