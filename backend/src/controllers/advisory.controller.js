const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');
const svc = require('../services/advisory.service');

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.listPublished(req.query);
  success(res, items, 'Advisories retrieved successfully', 200, meta);
});
exports.manage = asyncHandler(async (req, res) => {
  const { items, meta } = await svc.listManage(req.query, req.user);
  success(res, items, 'Advisories retrieved successfully', 200, meta);
});
exports.getOne = asyncHandler(async (req, res) =>
  success(res, await svc.getById(toId(req.params.id), req.user), 'Advisory retrieved successfully'));
exports.create = asyncHandler(async (req, res) =>
  success(res, await svc.create(req.body, req.user), 'Advisory created successfully', 201));
exports.update = asyncHandler(async (req, res) =>
  success(res, await svc.update(toId(req.params.id), req.body, req.user), 'Advisory updated successfully'));
exports.remove = asyncHandler(async (req, res) => {
  await svc.remove(toId(req.params.id), req.user);
  success(res, null, 'Advisory deleted successfully');
});
