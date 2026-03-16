const HttpError = require('../errors/httpError');
const { sendError } = require('../utils/apiResponse');

function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return sendError(res, error.statusCode, error.message);
  }

  return sendError(res, 500, 'Internal server error');
}

module.exports = {
  notFoundHandler,
  errorHandler
};
