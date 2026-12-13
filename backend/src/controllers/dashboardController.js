import { Activity } from '../models/Activity.js';
import { Bug } from '../models/Bug.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { withProgress } from '../utils/progress.js';
import { startOfToday } from '../utils/query.js';

export async function getDashboard(req, res) {
  const projects = await Project.find({ members: req.user._id }).sort({ createdAt: -1 });
  const inMine = { project: { $in: projects.map((p) => p._id) } };
  const countTasks = (filter = {}) => Task.countDocuments({ ...inMine, ...filter });

  const [total, pending, inProgress, completed, overdue, openBugs, activity, progress] = await Promise.all([
    countTasks(),
    countTasks({ status: 'todo' }),
    countTasks({ status: 'in_progress' }),
    countTasks({ status: 'completed' }),
    countTasks({ status: { $ne: 'completed' }, dueDate: { $lt: startOfToday() } }),
    Bug.countDocuments({ ...inMine, status: { $in: ['open', 'in_progress'] } }),
    Activity.find(inMine).sort({ createdAt: -1 }).limit(10).populate('user', 'name').populate('project', 'name'),
    withProgress(projects),
  ]);

  res.json({
    success: true,
    data: {
      totalProjects: projects.length,
      tasks: { total, pending, inProgress, completed, overdue },
      openBugs,
      projects: progress,
      activity,
    },
  });
}
