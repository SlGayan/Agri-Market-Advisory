const ApiError = require('../utils/ApiError');

// Usage: validate(schema) or validate(schema, 'query')
exports.validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
    if (error) {
      const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message.replace(/"/g, '') }));
      return next(new ApiError(400, 'Validation failed', errors));
    }
    req[source] = value;
    next();
  };
