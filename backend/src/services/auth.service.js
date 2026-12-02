const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const { audit } = require('../utils/activity');

const profileInclude = { farmerProfile: true, buyerProfile: true, officerProfile: true };

// Never send these fields to the client
const sanitize = (u) => {
  // eslint-disable-next-line no-unused-vars
  const { passwordHash, resetToken, resetTokenExpiry, ...safe } = u;
  return safe;
};

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

function profileCreate(role, district) {
  if (role === 'FARMER') return { farmerProfile: { create: { district: district || null } } };
  if (role === 'BUYER') return { buyerProfile: { create: { district: district || null } } };
  if (role === 'OFFICER') return { officerProfile: { create: { district: district || null } } };
  return {};
}

async function createUser({ name, email, password, phone, role, district }) {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new ApiError(409, 'Email is already registered');
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { name, email, passwordHash, phone: phone || null, role, ...profileCreate(role, district) },
    include: profileInclude,
  });
}

async function register(data) {
  const user = await createUser(data);
  await audit(user.id, 'REGISTER', 'User', user.id, { role: user.role });
  return { user: sanitize(user), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email }, include: profileInclude });
  // Same message for unknown email and wrong password (does not reveal which emails exist)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.status !== 'ACTIVE') throw new ApiError(403, `Your account is ${user.status.toLowerCase()}`);
  await audit(user.id, 'LOGIN', 'User', user.id);
  return { user: sanitize(user), token: signToken(user) };
}

async function me(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: profileInclude });
  return sanitize(user);
}

// No email server in this project: in development the reset token is returned in the response.
async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  let devToken;
  if (user) {
    const raw = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: sha256(raw), resetTokenExpiry: new Date(Date.now() + 30 * 60 * 1000) },
    });
    if (process.env.NODE_ENV !== 'production') devToken = raw;
  }
  return devToken;
}

async function resetPassword(token, password) {
  const user = await prisma.user.findFirst({
    where: { resetToken: sha256(token), resetTokenExpiry: { gt: new Date() } },
  });
  if (!user) throw new ApiError(400, 'Reset token is invalid or has expired');
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password, 10), resetToken: null, resetTokenExpiry: null },
  });
  await audit(user.id, 'RESET_PASSWORD', 'User', user.id);
}

module.exports = { createUser, register, login, me, forgotPassword, resetPassword, sanitize, profileInclude };
