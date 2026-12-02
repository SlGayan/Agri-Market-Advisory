// Error with an HTTP status code. Thrown in services/controllers, caught by error.middleware.js
class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

module.exports = ApiError;
