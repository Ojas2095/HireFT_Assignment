const express = require('express');
const { sendData } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { createJobSchema, updateJobSchema, listJobsQuerySchema } = require('../validators/jobValidators');
const { createApplicationSchema } = require('../validators/applicationValidators');
const { createJob, listOpenJobs, getJobById, updateJob, deleteJob } = require('../services/jobService');
const { createApplicationForJob, listApplicationsByJobId } = require('../services/applicationService');

const router = express.Router();

router.post(
  '/',
  validate(createJobSchema),
  asyncHandler(async (req, res) => {
    const job = await createJob(req.body);
    return sendData(res, 201, job);
  })
);

router.get(
  '/',
  validate(listJobsQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const jobs = await listOpenJobs(req.query.search, req.query.page, req.query.limit);
    return sendData(res, 200, jobs);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const job = await getJobById(req.params.id);
    return sendData(res, 200, job);
  })
);

router.patch(
  '/:id',
  validate(updateJobSchema),
  asyncHandler(async (req, res) => {
    const updated = await updateJob(req.params.id, req.body);
    return sendData(res, 200, updated);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await deleteJob(req.params.id);
    return sendData(res, 200, { deleted: true });
  })
);

router.post(
  '/:id/applications',
  validate(createApplicationSchema),
  asyncHandler(async (req, res) => {
    const application = await createApplicationForJob(req.params.id, req.body);
    return sendData(res, 201, application);
  })
);

router.get(
  '/:id/applications',
  asyncHandler(async (req, res) => {
    const applications = await listApplicationsByJobId(req.params.id);
    return sendData(res, 200, applications);
  })
);

module.exports = router;
