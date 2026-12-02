const prisma = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');
const { audit } = require('../utils/activity');
const svc = require('../services/market.service');

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.list(req.query);
  success(res, items, 'Market prices retrieved successfully', 200, meta);
});
exports.latest = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.latest(req.query);
  success(res, items, 'Latest market prices retrieved successfully', 200, meta);
});
exports.trend = asyncHandler(async (req, res) =>
  success(res, await svc.trend(req.query), 'Price trend retrieved successfully'));
exports.compare = asyncHandler(async (req, res) =>
  success(res, await svc.compare(req.query), 'Market comparison retrieved successfully'));
exports.getOne = asyncHandler(async (req, res) =>
  success(res, await svc.getById(toId(req.params.id)), 'Market price retrieved successfully'));
exports.create = asyncHandler(async (req, res) =>
  success(res, await svc.create(req.body, req.user), 'Market price created successfully', 201));
exports.update = asyncHandler(async (req, res) =>
  success(res, await svc.update(toId(req.params.id), req.body, req.user), 'Market price updated successfully'));
exports.remove = asyncHandler(async (req, res) => {
  await svc.remove(toId(req.params.id), req.user);
  success(res, null, 'Market price deleted successfully');
});

// Markets (locations)
exports.listMarkets = asyncHandler(async (req, res) =>
  success(res, await prisma.market.findMany({ orderBy: { name: 'asc' } }), 'Markets retrieved successfully'));
exports.createMarket = asyncHandler(async (req, res) => {
  const m = await prisma.market.create({ data: req.body });
  await audit(req.user.id, 'CREATE', 'Market', m.id);
  success(res, m, 'Market created successfully', 201);
});
exports.updateMarket = asyncHandler(async (req, res) => {
  const m = await prisma.market.update({ where: { id: toId(req.params.id) }, data: req.body });
  await audit(req.user.id, 'UPDATE', 'Market', m.id);
  success(res, m, 'Market updated successfully');
});
exports.removeMarket = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  await prisma.market.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'Market', id);
  success(res, null, 'Market deleted successfully');
});
