const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

async function loadUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET); // throws if invalid/expired
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (user.status !== 'ACTIVE') throw new ApiError(403, `Your account is ${user.status.toLowerCase()}`);
  return user;
}

// Token is required
exports.authenticate = asyncHandler(async (req, res, next) => {
  const user = await loadUser(req);
  if (!user) throw new ApiError(401, 'Authentication required');
  req.user = user;
  next();
});

// Token is optional (public routes that show more data to logged-in users)
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  req.user = (await loadUser(req)) || null;
  next();
});
