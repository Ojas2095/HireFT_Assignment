const { z } = require('zod');
const { APPLICATION_FLOW } = require('../constants/status');

const createApplicationSchema = z.object({
  applicantName: z.string().trim().min(1),
  email: z.string().trim().email(),
  resumeUrl: z.string().trim().url()
});

const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_FLOW)
});

module.exports = {
  createApplicationSchema,
  updateApplicationStatusSchema
};
