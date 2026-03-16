const { randomUUID } = require('crypto');
const { initializeDatastores, jobsDb, applicationsDb } = require('./datastore');
const { JOB_STATUS, APPLICATION_STATUS } = require('../constants/status');

function buildJob(input) {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    title: input.title,
    companyName: input.companyName,
    location: input.location,
    description: input.description,
    status: input.status,
    createdAt: now,
    updatedAt: now
  };
}

function buildApplication(input) {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    jobId: input.jobId,
    applicantName: input.applicantName,
    email: input.email.toLowerCase(),
    resumeUrl: input.resumeUrl,
    status: input.status,
    jobEmailKey: `${input.jobId}:${input.email.toLowerCase()}`,
    createdAt: now,
    updatedAt: now
  };
}

async function run() {
  await initializeDatastores();

  await jobsDb.remove({}, { multi: true });
  await applicationsDb.remove({}, { multi: true });

  const backendJob = buildJob({
    title: 'Backend Engineer',
    companyName: 'HireFT',
    location: 'Remote',
    description: 'Build and maintain backend services for hiring workflows.',
    status: JOB_STATUS.OPEN
  });

  const frontendJob = buildJob({
    title: 'Frontend Engineer',
    companyName: 'HireFT',
    location: 'Bengaluru',
    description: 'Work on recruiter and candidate-facing frontend features.',
    status: JOB_STATUS.CLOSED
  });

  await jobsDb.insert([backendJob, frontendJob]);

  const sampleApplication = buildApplication({
    jobId: backendJob.id,
    applicantName: 'Alex Carter',
    email: 'alex@example.com',
    resumeUrl: 'https://example.com/resume/alex',
    status: APPLICATION_STATUS.PENDING
  });

  await applicationsDb.insert(sampleApplication);

  console.log('Database seeded successfully.');
  console.log(`Open job ID: ${backendJob.id}`);
  console.log(`Sample application ID: ${sampleApplication.id}`);
}

run().catch((error) => {
  console.error('Database seed failed:', error.message);
  process.exit(1);
});
