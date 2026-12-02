// Standard JSON response shape: { success, message, data, meta? }
exports.success = (res, data = null, message = 'Success', status = 200, meta) =>
  res.status(status).json({ success: true, message, data, ...(meta ? { meta } : {}) });
