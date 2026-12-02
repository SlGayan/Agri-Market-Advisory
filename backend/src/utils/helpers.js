const ApiError = require('./ApiError');

// "12" -> 12, "abc" -> 400 error
exports.toId = (value, label = 'id') => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(400, `Invalid ${label}`);
  return n;
};

// "12" -> 12, "abc"/"" -> undefined (for optional query filters)
exports.toNum = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

// Normalise any date to UTC midnight (matches Prisma @db.Date)
exports.toDateOnly = (value) => {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};
