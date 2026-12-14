// Tasks and bugs follow the same rules (project access, assignee must be a member,
// filtering, paging), so both are built from this one factory.
import { findProjectForUser, isMember, isOwner, memberProjectIds } from '../utils/access.js';
import { logActivity } from '../utils/activity.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/query.js';

export function createIssueController({
  Model,
  kind, // 'task' or 'bug'
  creatorField,
  assigneeField,
  querySchema,
  createdAction, // e.g. ['task_created', 'created task']
  statusAction, // (status) => [action, verb phrase]
  onDelete = async () => {},
}) {
  const label = kind === 'task' ? 'Task' : 'Bug';
  // Passed as one array because it has to work on both a query and a saved document.
  const people = [
    { path: assigneeField, select: 'name email' },
    { path: creatorField, select: 'name email' },
    { path: 'project', select: 'name' },
  ];

  /** The item plus its project, only if the user belongs to that project. */
  async function findForUser(id, userId) {
    const item = await Model.findById(id);
    if (!item) throw new AppError(404, `${label} not found`);
    const project = await findProjectForUser(item.project, userId).catch((error) => {
      if (error instanceof AppError && error.status === 404) {
        throw new AppError(404, `${label} not found`);
      }
      throw error;
    });
    return { item, project };
  }

  function assertAssignable(project, userId) {
    if (userId && !isMember(project, userId)) {
      throw new AppError(400, 'The assignee must be a member of the project');
    }
  }

  const related = (item) => ({ kind, id: item._id });

  async function send(res, item, status = 200) {
    await item.populate(people);
    res.status(status).json({ success: true, data: item });
  }

  return {
    findForUser,

    async list(req, res) {
      const { page, limit, search, project, ...filters } = querySchema.parse(req.query);
      const query = {
        project: project
          ? (await findProjectForUser(project, req.user._id))._id
          : { $in: await memberProjectIds(req.user._id) },
      };
      for (const [field, value] of Object.entries(filters)) {
        if (value !== undefined) query[field] = value === 'me' ? req.user._id : value;
      }
      if (search) query.title = { $regex: escapeRegex(search), $options: 'i' };

      const [items, total] = await Promise.all([
        Model.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .populate(people),
        Model.countDocuments(query),
      ]);
      res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) } });
    },

    async get(req, res) {
      const { item } = await findForUser(req.params.id, req.user._id);
      await send(res, item);
    },

    async create(req, res) {
      const project = await findProjectForUser(req.body.project, req.user._id);
      assertAssignable(project, req.body[assigneeField]);
      const item = await Model.create({ ...req.body, [creatorField]: req.user._id });
      const [action, verb] = createdAction;
      await logActivity(req, project._id, action, `${verb} "${item.title}"`, related(item));
      await send(res, item, 201);
    },

    async update(req, res) {
      const { item, project } = await findForUser(req.params.id, req.user._id);
      assertAssignable(project, req.body[assigneeField]);
      item.set(req.body);
      const statusChanged = item.isModified('status');
      const reassigned = item.isModified(assigneeField) && item[assigneeField];
      await item.save();

      if (statusChanged) {
        const [action, verb] = statusAction(item.status);
        await logActivity(req, project._id, action, `${verb} "${item.title}"`, related(item));
      }
      if (reassigned) {
        await logActivity(req, project._id, `${kind}_assigned`, `assigned "${item.title}"`, related(item));
      }
      await send(res, item);
    },

    async remove(req, res) {
      const { item, project } = await findForUser(req.params.id, req.user._id);
      const created = String(item[creatorField]) === String(req.user._id);
      if (!created && !isOwner(project, req.user._id)) {
        throw new AppError(403, `Only the project owner or its creator can delete this ${kind}`);
      }
      await onDelete(item);
      await item.deleteOne();
      await logActivity(req, project._id, `${kind}_deleted`, `deleted ${kind} "${item.title}"`);
      res.json({ success: true, data: null });
    },
  };
}
