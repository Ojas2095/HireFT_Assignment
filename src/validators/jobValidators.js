const { z } = require('zod');
const { JOB_STATUS } = require('../constants/status');

const jobStatusValues = [JOB_STATUS.OPEN, JOB_STATUS.CLOSED];

const createJobSchema = z.object({
  title: z.string().trim().min(1),
  companyName: z.string().trim().min(1),
  location: z.string().trim().min(1),
  description: z.string().trim().min(1),
  status: z.enum(jobStatusValues).default(JOB_STATUS.OPEN)
});

const updateJobSchema = z.object({
  title: z.string().trim().min(1).optional(),
  companyName: z.string().trim().min(1).optional(),
  location: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  status: z.enum(jobStatusValues).optional()
}).refine((payload) => Object.keys(payload).length > 0, {
  message: 'At least one field is required for update'
});

const listJobsQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});

module.exports = {
  createJobSchema,
  updateJobSchema,
  listJobsQuerySchema
};
