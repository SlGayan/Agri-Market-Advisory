const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');
const svc = require('../services/crop.service');

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.listPublic(req.query);
  success(res, items, 'Crop listings retrieved successfully', 200, meta);
});
exports.mine = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.listMine(req.query, req.user);
  success(res, items, 'Your crop listings retrieved successfully', 200, meta);
});
exports.getOne = asyncHandler(async (req, res) =>
  success(res, await svc.getById(toId(req.params.id)), 'Crop listing retrieved successfully'));
exports.create = asyncHandler(async (req, res) =>
  success(res, await svc.create(req.body, req.user), 'Crop listing created successfully', 201));
exports.update = asyncHandler(async (req, res) =>
  success(res, await svc.update(toId(req.params.id), req.body, req.user), 'Crop listing updated successfully'));
exports.remove = asyncHandler(async (req, res) => {
  await svc.remove(toId(req.params.id), req.user);
  success(res, null, 'Crop listing deleted successfully');
});
