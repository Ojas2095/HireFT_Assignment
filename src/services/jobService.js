const { randomUUID } = require('crypto');
const { jobsDb, applicationsDb } = require('../db/datastore');
const { JOB_STATUS } = require('../constants/status');
const HttpError = require('../errors/httpError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createJob(payload) {
  const now = new Date().toISOString();

  const job = {
    id: randomUUID(),
    title: payload.title,
    companyName: payload.companyName,
    location: payload.location,
    description: payload.description,
    status: payload.status || JOB_STATUS.OPEN,
    createdAt: now,
    updatedAt: now
  };

  await jobsDb.insert(job);
  return job;
}

async function listOpenJobs(search, page, limit) {
  const query = {
    status: JOB_STATUS.OPEN
  };

  if (search && search.trim().length > 0) {
    const safe = escapeRegex(search.trim());
    const matcher = new RegExp(safe, 'i');

    query.$or = [
      { title: matcher },
      { companyName: matcher },
      { location: matcher },
      { description: matcher }
    ];
  }

  const allOpenJobs = await jobsDb.find(query).sort({ createdAt: -1 });

  const total = allOpenJobs.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const items = allOpenJobs.slice(offset, offset + limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages
    }
  };
}

async function getJobById(id) {
  const job = await jobsDb.findOne({ id });
  if (!job) {
    throw new HttpError(404, `Job not found: ${id}`);
  }

  return job;
}

async function updateJob(id, payload) {
  await getJobById(id);

  const updates = {
    ...payload,
    updatedAt: new Date().toISOString()
  };

  await jobsDb.update({ id }, { $set: updates });
  return getJobById(id);
}

async function deleteJob(id) {
  await getJobById(id);

  const applicationCount = await applicationsDb.count({ jobId: id });
  if (applicationCount > 0) {
    throw new HttpError(409, 'Cannot delete a job that has applications');
  }

  await jobsDb.remove({ id }, {});
}

module.exports = {
  createJob,
  listOpenJobs,
  getJobById,
  updateJob,
  deleteJob
};
