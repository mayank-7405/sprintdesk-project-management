import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Activity } from '../src/models/Activity.js';
import { Comment } from '../src/models/Comment.js';
import { Task } from '../src/models/Task.js';
import { clearTestDB, connectTestDB, disconnectTestDB } from './helpers/db.js';

const app = createApp({ clientOrigin: 'http://localhost:5173' });

/** Registers a user and returns a small client that sends their token. */
async function signUp(name) {
  const email = `${name}@example.com`;
  const { body } = await request(app).post('/api/auth/register').send({ name, email, password: 'secret123' });
  const auth = (method) => (url) => request(app)[method](`/api${url}`).set('Authorization', `Bearer ${body.data.token}`);
  return { ...body.data.user, email, get: auth('get'), post: auth('post'), put: auth('put'), del: auth('delete') };
}

let owner, member, outsider, project;

beforeAll(connectTestDB);
afterAll(disconnectTestDB);
beforeEach(async () => {
  await clearTestDB();
  [owner, member, outsider] = await Promise.all(['owner', 'member', 'outsider'].map(signUp));
  project = (await owner.post('/projects').send({ name: 'Website' })).body.data;
  await owner.post(`/projects/${project._id}/members`).send({ email: member.email });
});

const newTask = (user, extra = {}) =>
  user.post('/tasks').send({ project: project._id, title: 'Build login page', ...extra });

describe('projects', () => {
  it('lists, reads and updates a project', async () => {
    expect((await owner.get('/projects')).body.data).toHaveLength(1);
    expect((await member.get(`/projects/${project._id}`)).status).toBe(200);
    const res = await owner.put(`/projects/${project._id}`).send({ status: 'on_hold' });
    expect(res.body.data.status).toBe('on_hold');
  });

  it('hides the project from outsiders and limits changes to the owner', async () => {
    expect((await outsider.get(`/projects/${project._id}`)).status).toBe(404);
    expect((await outsider.get('/projects')).body.data).toHaveLength(0);
    expect((await member.put(`/projects/${project._id}`).send({ name: 'Mine now' })).status).toBe(403);
    expect((await member.del(`/projects/${project._id}`)).status).toBe(403);
  });

  it('rejects an invalid id and an empty update', async () => {
    expect((await owner.get('/projects/abc')).status).toBe(400);
    expect((await owner.put(`/projects/${project._id}`).send({})).status).toBe(400);
  });

  it('deletes everything that belongs to the project', async () => {
    const task = (await newTask(owner)).body.data;
    await owner.post(`/tasks/${task._id}/comments`).send({ text: 'Started' });
    expect((await owner.del(`/projects/${project._id}`)).status).toBe(200);
    expect(await Task.countDocuments()).toBe(0);
    expect(await Comment.countDocuments()).toBe(0);
    expect(await Activity.countDocuments()).toBe(0);
  });

  it('unassigns a removed member', async () => {
    const task = (await newTask(owner, { assignee: member._id })).body.data;
    await owner.del(`/projects/${project._id}/members/${member._id}`);
    expect((await owner.get(`/tasks/${task._id}`)).body.data.assignee).toBeNull();
    expect((await member.get(`/tasks/${task._id}`)).status).toBe(404);
  });
});

describe('tasks', () => {
  it('creates, assigns, moves and re-prioritises a task', async () => {
    const { body } = await newTask(owner, { assignee: member._id });
    expect(body.data.assignee.name).toBe('member');
    const res = await member.put(`/tasks/${body.data._id}`).send({ status: 'in_progress', priority: 'high' });
    expect(res.body.data).toMatchObject({ status: 'in_progress', priority: 'high' });
  });

  it('rejects invalid data and an assignee outside the project', async () => {
    expect((await newTask(owner, { priority: 'urgent' })).status).toBe(400);
    expect((await newTask(owner, { assignee: outsider._id })).status).toBe(400);
  });

  it('cannot be read or changed by an outsider', async () => {
    const task = (await newTask(owner)).body.data;
    expect((await outsider.get(`/tasks/${task._id}`)).status).toBe(404);
    expect((await outsider.put(`/tasks/${task._id}`).send({ status: 'completed' })).status).toBe(404);
    expect((await outsider.get(`/tasks/${task._id}/comments`)).status).toBe(404);
    expect((await member.del(`/tasks/${task._id}`)).status).toBe(403);
  });

  it('filters by status and searches the title literally', async () => {
    await newTask(owner);
    await newTask(owner, { title: 'Fix (header)', status: 'completed' });
    expect((await owner.get('/tasks?status=completed')).body.data.total).toBe(1);
    expect((await owner.get('/tasks?search=(head')).body.data.total).toBe(1);
  });

  it('adds and returns comments', async () => {
    const task = (await newTask(owner)).body.data;
    await member.post(`/tasks/${task._id}/comments`).send({ text: 'Looks good' });
    const res = await owner.get(`/tasks/${task._id}/comments`);
    expect(res.body.data[0]).toMatchObject({ text: 'Looks good', user: { name: 'member' } });
  });
});

describe('bugs', () => {
  it('reports, updates, filters and records resolution', async () => {
    const bug = (await member.post('/bugs').send({ project: project._id, title: 'Button broken' })).body.data;
    await owner.put(`/bugs/${bug._id}`).send({ severity: 'critical', status: 'resolved' });
    const res = await owner.get(`/bugs?project=${project._id}&severity=critical`);
    expect(res.body.data.items[0].status).toBe('resolved');
    expect(await Activity.countDocuments({ action: 'bug_resolved' })).toBe(1);
    expect((await outsider.get(`/bugs/${bug._id}`)).status).toBe(404);
  });
});

describe('dashboard', () => {
  it('matches the records in the database', async () => {
    await newTask(owner, { status: 'completed' });
    await newTask(owner, { status: 'in_progress', dueDate: '2020-01-01' });
    await newTask(owner);
    const { data } = (await owner.get('/dashboard')).body;
    expect(data.totalProjects).toBe(1);
    expect(data.tasks).toEqual({ total: 3, pending: 1, inProgress: 1, completed: 1, overdue: 1 });
    expect(data.projects[0].progress).toBe(33);
    expect((await outsider.get('/dashboard')).body.data.tasks.total).toBe(0);
  });
});
