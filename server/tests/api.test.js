import 'dotenv/config';
import { after, afterEach, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

let token;
let projectId;
let taskId;

const REQUIRED_TEST_DATABASE = 'devflow_test';

before(async () => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';

  const testMongoUri = process.env.TEST_MONGODB_URI;
  if (!testMongoUri) {
    throw new Error(
      'TEST_MONGODB_URI is missing. Add a dedicated devflow_test database URI to server/.env.'
    );
  }

  await connectDB(testMongoUri);

  // Safety check: tests clear collections after each test. Never allow them to
  // run against the development or production database.
  if (mongoose.connection.name !== REQUIRED_TEST_DATABASE) {
    await mongoose.disconnect();
    throw new Error(
      `Refusing to run tests against database "${mongoose.connection.name}". ` +
      `TEST_MONGODB_URI must end with /${REQUIRED_TEST_DATABASE}.`
    );
  }
});

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map(collection => collection.deleteMany({})));
  }
  token = undefined;
  projectId = undefined;
  taskId = undefined;
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

describe('DevFlow API', () => {
  test('health endpoint responds', async () => {
    const response = await request(app).get('/api/health');
    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'ok');
  });

  test('registration, project and task workflows work', async () => {
    const register = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dev Tester', email: 'dev@example.com', password: 'password123' });
    assert.equal(register.status, 201);
    token = register.body.token;

    const unauthorized = await request(app).get('/api/projects');
    assert.equal(unauthorized.status, 401);

    const project = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Website Redesign', key: 'WEB', description: 'Redesign the product website' });
    assert.equal(project.status, 201);
    projectId = project.body.project._id;

    const task = await request(app)
      .post(`/api/tasks/project/${projectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Create landing page', type: 'task', priority: 'high' });
    assert.equal(task.status, 201);
    taskId = task.body.task._id;

    const updated = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in-progress' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.task.status, 'in-progress');

    const comment = await request(app)
      .post(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'I have started this task.' });
    assert.equal(comment.status, 201);
    assert.equal(comment.body.task.comments.length, 1);

    const dashboard = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashboard.status, 200);
    assert.equal(dashboard.body.stats.total, 1);
    assert.equal(dashboard.body.stats.inProgress, 1);
  });

  test('project membership prevents cross-user access', async () => {
    const owner = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Project Owner', email: 'owner@example.com', password: 'password123' });
    const project = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.body.token}`)
      .send({ name: 'Private Project', key: 'PRIV' });
    const issue = await request(app)
      .post(`/api/tasks/project/${project.body.project._id}`)
      .set('Authorization', `Bearer ${owner.body.token}`)
      .send({ title: 'Private issue' });
    const outsider = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Outsider User', email: 'outsider@example.com', password: 'password123' });

    const readProject = await request(app)
      .get(`/api/projects/${project.body.project._id}`)
      .set('Authorization', `Bearer ${outsider.body.token}`);
    const readIssues = await request(app)
      .get(`/api/tasks/project/${project.body.project._id}`)
      .set('Authorization', `Bearer ${outsider.body.token}`);
    const updateIssue = await request(app)
      .patch(`/api/tasks/${issue.body.task._id}`)
      .set('Authorization', `Bearer ${outsider.body.token}`)
      .send({ title: 'Try to modify' });

    assert.equal(readProject.status, 404);
    assert.equal(readIssues.status, 404);
    assert.equal(updateIssue.status, 404);
  });

  test('rejects weak passwords and invalid task status', async () => {
    const weak = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'weak@example.com', password: '123' });
    assert.equal(weak.status, 400);

    const user = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'valid@example.com', password: 'password123' });
    const project = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ name: 'QA Project', key: 'QA1' });
    const invalid = await request(app)
      .post(`/api/tasks/project/${project.body.project._id}`)
      .set('Authorization', `Bearer ${user.body.token}`)
      .send({ title: 'Bad status task', status: 'blocked' });
    assert.equal(invalid.status, 400);
  });

  test('accepts passwords of 72 UTF-8 bytes', async () => {
    const password = '€'.repeat(24);
    assert.equal(Buffer.byteLength(password, 'utf8'), 72);

    const registered = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Boundary User', email: 'boundary@example.com', password });
    assert.equal(registered.status, 201);

    const loggedIn = await request(app)
      .post('/api/auth/login')
      .send({ email: 'boundary@example.com', password });
    assert.equal(loggedIn.status, 200);
  });

  test('rejects registration passwords exceeding 72 UTF-8 bytes', async () => {
    const password = '€'.repeat(25);
    assert.equal(Buffer.byteLength(password, 'utf8'), 75);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Oversized User', email: 'oversized@example.com', password });
    assert.equal(response.status, 400);
    assert.ok(response.body.errors.some(error =>
      error.field === 'password' && error.message === 'Password must be no more than 72 UTF-8 bytes.'
    ));
  });

  test('rejects oversized login passwords sharing the first 72 bytes with a valid password', async () => {
    const password = 'a'.repeat(72);
    const registered = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Login Boundary', email: 'login-boundary@example.com', password });
    assert.equal(registered.status, 201);

    const oversizedPassword = `${password}b`;
    assert.equal(Buffer.byteLength(oversizedPassword, 'utf8'), 73);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login-boundary@example.com', password: oversizedPassword });
    assert.equal(login.status, 400);
    assert.ok(login.body.errors.some(error =>
      error.field === 'password' && error.message === 'Password must be no more than 72 UTF-8 bytes.'
    ));
  });
});
