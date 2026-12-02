// Crop categories and crop types (the master list used by listings and market prices)
const prisma = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');
const { audit } = require('../utils/activity');

exports.listCategories = asyncHandler(async (req, res) =>
  success(res, await prisma.cropCategory.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { crops: true } } } }),
    'Crop categories retrieved successfully'));
exports.createCategory = asyncHandler(async (req, res) => {
  const c = await prisma.cropCategory.create({ data: req.body });
  await audit(req.user.id, 'CREATE', 'CropCategory', c.id);
  success(res, c, 'Crop category created successfully', 201);
});
exports.updateCategory = asyncHandler(async (req, res) => {
  const c = await prisma.cropCategory.update({ where: { id: toId(req.params.id) }, data: req.body });
  await audit(req.user.id, 'UPDATE', 'CropCategory', c.id);
  success(res, c, 'Crop category updated successfully');
});
exports.removeCategory = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  await prisma.cropCategory.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'CropCategory', id);
  success(res, null, 'Crop category deleted successfully');
});

exports.listCropTypes = asyncHandler(async (req, res) =>
  success(res, await prisma.crop.findMany({ orderBy: { name: 'asc' }, include: { category: true } }),
    'Crops retrieved successfully'));
exports.createCropType = asyncHandler(async (req, res) => {
  const c = await prisma.crop.create({ data: req.body, include: { category: true } });
  await audit(req.user.id, 'CREATE', 'Crop', c.id);
  success(res, c, 'Crop created successfully', 201);
});
exports.updateCropType = asyncHandler(async (req, res) => {
  const c = await prisma.crop.update({ where: { id: toId(req.params.id) }, data: req.body, include: { category: true } });
  await audit(req.user.id, 'UPDATE', 'Crop', c.id);
  success(res, c, 'Crop updated successfully');
});
exports.removeCropType = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  await prisma.crop.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'Crop', id);
  success(res, null, 'Crop deleted successfully');
});

exports.listAdvisoryCategories = asyncHandler(async (req, res) =>
  success(res, await prisma.advisoryCategory.findMany({ orderBy: { id: 'asc' } }), 'Advisory categories retrieved successfully'));
