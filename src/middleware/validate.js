const { ZodError } = require('zod');
const HttpError = require('../errors/httpError');

function formatZodIssues(error) {
  return error.issues.map((issue) => {
    const path = issue.path.join('.');
    return path ? `${path}: ${issue.message}` : issue.message;
  }).join(', ');
}

function validate(schema, target = 'body') {
  return (req, _res, next) => {
    try {
      req[target] = schema.parse(req[target]);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new HttpError(400, formatZodIssues(error)));
        return;
      }

      next(error);
    }
  };
}

module.exports = validate;
