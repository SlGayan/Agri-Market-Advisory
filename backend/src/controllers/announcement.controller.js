const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');
const { audit } = require('../utils/activity');

const include = { author: { select: { id: true, name: true } } };

exports.list = asyncHandler(async (req, res) =>
  success(res, await prisma.announcement.findMany({ where: { isActive: true }, include, orderBy: { createdAt: 'desc' }, take: 20 }),
    'Announcements retrieved successfully'));

exports.manage = asyncHandler(async (req, res) =>
  success(res, await prisma.announcement.findMany({ include, orderBy: { createdAt: 'desc' }, take: 100 }),
    'Announcements retrieved successfully'));

exports.create = asyncHandler(async (req, res) => {
  const a = await prisma.announcement.create({ data: { ...req.body, authorId: req.user.id }, include });
  await audit(req.user.id, 'CREATE', 'Announcement', a.id);
  success(res, a, 'Announcement created successfully', 201);
});

async function checkOwner(req) {
  const id = toId(req.params.id);
  const a = await prisma.announcement.findUnique({ where: { id } });
  if (!a) throw new ApiError(404, 'Announcement not found');
  if (a.authorId !== req.user.id && req.user.role !== 'ADMIN') throw new ApiError(403, 'You can only change your own announcements');
  return id;
}

exports.update = asyncHandler(async (req, res) => {
  const id = await checkOwner(req);
  const a = await prisma.announcement.update({ where: { id }, data: req.body, include });
  await audit(req.user.id, 'UPDATE', 'Announcement', id);
  success(res, a, 'Announcement updated successfully');
});

exports.remove = asyncHandler(async (req, res) => {
  const id = await checkOwner(req);
  await prisma.announcement.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'Announcement', id);
  success(res, null, 'Announcement deleted successfully');
});
