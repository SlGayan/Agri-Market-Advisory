const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { getPagination, buildMeta } = require('../utils/pagination');
const { toId } = require('../utils/helpers');
const { audit, notify } = require('../utils/activity');
const auth = require('../services/auth.service');

const select = {
  id: true, name: true, email: true, phone: true, role: true, status: true, createdAt: true, updatedAt: true,
  farmerProfile: true, buyerProfile: true, officerProfile: true,
};

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const where = {};
  if (['ADMIN', 'FARMER', 'BUYER', 'OFFICER'].includes(req.query.role)) where.role = req.query.role;
  if (['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'].includes(req.query.status)) where.status = req.query.status;
  if (req.query.search) {
    where.OR = [
      { name: { contains: String(req.query.search), mode: 'insensitive' } },
      { email: { contains: String(req.query.search), mode: 'insensitive' } },
    ];
  }
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, select, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.user.count({ where }),
  ]);
  success(res, items, 'Users retrieved successfully', 200, buildMeta(page, limit, total));
});

exports.getOne = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  if (req.user.role !== 'ADMIN' && req.user.id !== id) throw new ApiError(403, 'You can only view your own profile');
  const user = await prisma.user.findUnique({ where: { id }, select });
  if (!user) throw new ApiError(404, 'User not found');
  success(res, user, 'User retrieved successfully');
});

// Admin creates ADMIN / OFFICER (or any) accounts
exports.create = asyncHandler(async (req, res) => {
  const user = await auth.createUser(req.body);
  await audit(req.user.id, 'CREATE', 'User', user.id, { role: user.role });
  success(res, auth.sanitize(user), 'User created successfully', 201);
});

exports.update = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const isAdmin = req.user.role === 'ADMIN';
  if (!isAdmin && req.user.id !== id) throw new ApiError(403, 'You can only update your own profile');
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new ApiError(404, 'User not found');

  const b = req.body;
  const userData = {};
  if (b.name !== undefined) userData.name = b.name;
  if (b.phone !== undefined) userData.phone = b.phone || null;
  if (b.status !== undefined) {
    if (!isAdmin) throw new ApiError(403, 'Only administrators can change account status');
    if (id === req.user.id) throw new ApiError(400, 'You cannot change your own account status');
    userData.status = b.status;
  }

  const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v || null]));
  if (target.role === 'FARMER') {
    const p = clean({ farmName: b.farmName, district: b.district, address: b.address, bio: b.bio });
    if (Object.keys(p).length) userData.farmerProfile = { upsert: { create: p, update: p } };
  } else if (target.role === 'BUYER') {
    const p = clean({ businessName: b.businessName, district: b.district, address: b.address });
    if (Object.keys(p).length) userData.buyerProfile = { upsert: { create: p, update: p } };
  } else if (target.role === 'OFFICER') {
    const p = clean({ designation: b.designation, office: b.office, district: b.district });
    if (Object.keys(p).length) userData.officerProfile = { upsert: { create: p, update: p } };
  }

  const user = await prisma.user.update({ where: { id }, data: userData, select });
  await audit(req.user.id, 'UPDATE', 'User', id, b.status ? { status: b.status } : undefined);
  if (b.status && b.status !== target.status) {
    await notify(id, 'Account status changed', `Your account is now ${b.status.toLowerCase()}.`);
  }
  success(res, user, 'User updated successfully');
});

exports.remove = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  if (id === req.user.id) throw new ApiError(400, 'You cannot delete your own account');
  await prisma.user.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'User', id);
  success(res, null, 'User deleted successfully');
});
