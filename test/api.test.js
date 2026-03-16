const fs = require('fs');
const os = require('os');
const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hireft-assessment-'));
process.env.DB_PATH = path.join(tempDir, 'test.db');
process.env.PORT = '0';

const app = require('../src/app');
const { initializeDatastores, jobsDb, applicationsDb } = require('../src/db/datastore');

async function resetDb() {
  await initializeDatastores();
  await jobsDb.remove({}, { multi: true });
  await applicationsDb.remove({}, { multi: true });
}

async function createOpenJob() {
  const response = await request(app)
    .post('/jobs')
    .send({
      title: 'Backend Engineer',
      companyName: 'HireFT',
      location: 'Remote',
      description: 'Build APIs',
      status: 'open'
    });

  return response.body.data;
}

test('creates a job successfully', async () => {
  await resetDb();

  const response = await request(app)
    .post('/jobs')
    .send({
      title: 'Backend Engineer',
      companyName: 'HireFT',
      location: 'Remote',
      description: 'Build APIs',
      status: 'open'
    });

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.data.title, 'Backend Engineer');
  assert.equal(response.body.data.status, 'open');
});

test('lists open jobs with pagination metadata', async () => {
  await resetDb();

  await request(app)
    .post('/jobs')
    .send({
      title: 'Backend Engineer',
      companyName: 'HireFT',
      location: 'Remote',
      description: 'Build APIs',
      status: 'open'
    });

  await request(app)
    .post('/jobs')
    .send({
      title: 'Platform Engineer',
      companyName: 'HireFT',
      location: 'Remote',
      description: 'Scale systems',
      status: 'open'
    });

  await request(app)
    .post('/jobs')
    .send({
      title: 'Closed Role',
      companyName: 'HireFT',
      location: 'Remote',
      description: 'Should not appear',
      status: 'closed'
    });

  const response = await request(app).get('/jobs?page=1&limit=1');

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.data.items.length, 1);
  assert.equal(response.body.data.pagination.page, 1);
  assert.equal(response.body.data.pagination.limit, 1);
  assert.equal(response.body.data.pagination.total, 2);
  assert.equal(response.body.data.pagination.totalPages, 2);
});

test('rejects duplicate application for same job and email', async () => {
  await resetDb();

  const job = await createOpenJob();

  const payload = {
    applicantName: 'Casey',
    email: 'casey@example.com',
    resumeUrl: 'https://example.com/resume/casey'
  };

  const firstResponse = await request(app)
    .post(`/jobs/${job.id}/applications`)
    .send(payload);

  assert.equal(firstResponse.statusCode, 201);

  const duplicateResponse = await request(app)
    .post(`/jobs/${job.id}/applications`)
    .send(payload);

  assert.equal(duplicateResponse.statusCode, 409);
  assert.equal(duplicateResponse.body.error, 'Candidate has already applied to this job');
});

test('rejects invalid application status transition', async () => {
  await resetDb();

  const job = await createOpenJob();
  const applicationResponse = await request(app)
    .post(`/jobs/${job.id}/applications`)
    .send({
      applicantName: 'Jordan',
      email: 'jordan@example.com',
      resumeUrl: 'https://example.com/resume/jordan'
    });

  const invalidTransitionResponse = await request(app)
    .patch(`/applications/${applicationResponse.body.data.id}/status`)
    .send({ status: 'accepted' });

  assert.equal(invalidTransitionResponse.statusCode, 400);
  assert.equal(
    invalidTransitionResponse.body.error,
    "Invalid status transition: cannot move from 'pending' to 'accepted'"
  );
});
