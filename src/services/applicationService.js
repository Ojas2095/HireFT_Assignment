const { randomUUID } = require('crypto');
const { applicationsDb } = require('../db/datastore');
const { APPLICATION_FLOW, APPLICATION_STATUS, JOB_STATUS } = require('../constants/status');
const HttpError = require('../errors/httpError');
const { getJobById } = require('./jobService');

async function createApplicationForJob(jobId, payload) {
  const job = await getJobById(jobId);

  if (job.status !== JOB_STATUS.OPEN) {
    throw new HttpError(409, `Cannot apply to closed job: ${jobId}`);
  }

  const normalizedEmail = payload.email.toLowerCase();
  const jobEmailKey = `${jobId}:${normalizedEmail}`;

  const existing = await applicationsDb.findOne({ jobEmailKey });
  if (existing) {
    throw new HttpError(409, 'Candidate has already applied to this job');
  }

  const now = new Date().toISOString();
  const application = {
    id: randomUUID(),
    jobId,
    applicantName: payload.applicantName,
    email: normalizedEmail,
    resumeUrl: payload.resumeUrl,
    status: APPLICATION_STATUS.PENDING,
    jobEmailKey,
    createdAt: now,
    updatedAt: now
  };

  await applicationsDb.insert(application);
  return application;
}

async function listApplicationsByJobId(jobId) {
  await getJobById(jobId);
  return applicationsDb.find({ jobId }).sort({ createdAt: -1 });
}

async function getApplicationById(id) {
  const application = await applicationsDb.findOne({ id });
  if (!application) {
    throw new HttpError(404, `Application not found: ${id}`);
  }

  return application;
}

async function moveApplicationStatus(id, targetStatus) {
  const application = await getApplicationById(id);

  const currentIndex = APPLICATION_FLOW.indexOf(application.status);
  const nextIndex = currentIndex + 1;

  if (nextIndex >= APPLICATION_FLOW.length) {
    throw new HttpError(400, `No further status transition allowed from '${application.status}'`);
  }

  const expectedNextStatus = APPLICATION_FLOW[nextIndex];
  if (targetStatus !== expectedNextStatus) {
    throw new HttpError(
      400,
      `Invalid status transition: cannot move from '${application.status}' to '${targetStatus}'`
    );
  }

  await applicationsDb.update(
    { id },
    {
      $set: {
        status: targetStatus,
        updatedAt: new Date().toISOString()
      }
    }
  );

  return getApplicationById(id);
}

module.exports = {
  createApplicationForJob,
  listApplicationsByJobId,
  getApplicationById,
  moveApplicationStatus
};
