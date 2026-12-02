const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const svc = require('../services/weather.service');

exports.locations = asyncHandler(async (req, res) => success(res, svc.LOCATIONS, 'Locations retrieved successfully'));
exports.current = asyncHandler(async (req, res) =>
  success(res, await svc.current(req.query), 'Current weather retrieved successfully'));
exports.forecast = asyncHandler(async (req, res) =>
  success(res, await svc.forecast(req.query), 'Weather forecast retrieved successfully'));
