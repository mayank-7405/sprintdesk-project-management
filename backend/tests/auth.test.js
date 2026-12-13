import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { clearTestDB, connectTestDB, disconnectTestDB } from './helpers/db.js';

const app = createApp({ clientOrigin: 'http://localhost:5173' });
const account = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

const register = (body = account) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);
const getMe = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

beforeAll(connectTestDB);
beforeEach(clearTestDB);
afterAll(disconnectTestDB);

describe('register', () => {
  it('creates an account, returns a token and never the password', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(account.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('stores a hash, not the password', async () => {
    await register();
    const stored = await User.findOne({ email: account.email }).select('+password');
    expect(stored.password).not.toBe(account.password);
    expect(await stored.matchesPassword(account.password)).toBe(true);
  });

  it('rejects the same email again, ignoring letter case', async () => {
    await register();
    const res = await register({ ...account, email: 'ASHA@example.com' });
    expect(res.status).toBe(409);
  });

  it('lists every invalid field', async () => {
    const res = await register({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });
});

describe('login', () => {
  beforeEach(() => register());

  it('accepts the right password', async () => {
    const res = await login(account);
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await login({ ...account, password: 'wrong1234' });
    const unknown = await login({ ...account, email: 'nobody@example.com' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('rejects a query object in place of a string', async () => {
    const res = await login({ email: { $ne: null }, password: 'anything1' });
    expect(res.status).toBe(400);
  });
});

describe('protected routes', () => {
  it('returns the current user for a valid token', async () => {
    const { body } = await register();
    const res = await getMe(body.data.token);
    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe(account.name);
  });

  it('rejects a missing, forged or expired token', async () => {
    const { body } = await register();
    const forged = jwt.sign({ sub: body.data.user._id }, 'x'.repeat(40));
    const expired = jwt.sign({ sub: body.data.user._id, exp: 1 }, env.JWT_SECRET);

    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await getMe(forged)).status).toBe(401);
    expect((await getMe(expired)).body.message).toMatch(/expired/);
  });
});

describe('profile', () => {
  it('changes only the name, ignoring other fields', async () => {
    const { body } = await register();
    const res = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${body.data.token}`)
      .send({ name: 'Asha R', email: 'other@example.com' });
    expect(res.body.data.user.name).toBe('Asha R');
    expect(res.body.data.user.email).toBe(account.email);
  });

  it('changes the password only with the current one', async () => {
    const { body } = await register();
    const change = (currentPassword) =>
      request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${body.data.token}`)
        .send({ currentPassword, newPassword: 'brandnew456' });

    expect((await change('wrong1234')).status).toBe(400);
    expect((await change(account.password)).status).toBe(200);
    expect((await login(account)).status).toBe(401);
    expect((await login({ ...account, password: 'brandnew456' })).status).toBe(200);
  });
});
