import { Task } from '../models/Task.js';

/** Adds task totals and a completion percentage to each project, using one query. */
export async function withProgress(projects) {
  const rows = await Task.aggregate([
    { $match: { project: { $in: projects.map((p) => p._id) } } },
    { $group: { _id: { project: '$project', status: '$status' }, count: { $sum: 1 } } },
  ]);

  return projects.map((project) => {
    const mine = rows.filter((r) => String(r._id.project) === String(project._id));
    const total = mine.reduce((sum, r) => sum + r.count, 0);
    const completed = mine.find((r) => r._id.status === 'completed')?.count ?? 0;
    return {
      ...project.toJSON(),
      taskCount: total,
      completedCount: completed,
      progress: total ? Math.round((completed / total) * 100) : 0,
    };
  });
}
