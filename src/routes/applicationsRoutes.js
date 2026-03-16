const express = require('express');
const { sendData } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { updateApplicationStatusSchema } = require('../validators/applicationValidators');
const { getApplicationById, moveApplicationStatus } = require('../services/applicationService');

const router = express.Router();

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const application = await getApplicationById(req.params.id);
    return sendData(res, 200, application);
  })
);

router.patch(
  '/:id/status',
  validate(updateApplicationStatusSchema),
  asyncHandler(async (req, res) => {
    const updated = await moveApplicationStatus(req.params.id, req.body.status);
    return sendData(res, 200, updated);
  })
);

module.exports = router;
