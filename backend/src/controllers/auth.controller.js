const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const auth = require('../services/auth.service');

exports.register = asyncHandler(async (req, res) =>
  success(res, await auth.register(req.body), 'Registration successful', 201));

exports.login = asyncHandler(async (req, res) =>
  success(res, await auth.login(req.body), 'Login successful'));

exports.me = asyncHandler(async (req, res) =>
  success(res, await auth.me(req.user.id), 'Profile retrieved successfully'));

exports.forgotPassword = asyncHandler(async (req, res) => {
  const devToken = await auth.forgotPassword(req.body.email);
  // devToken exists only outside production (no email server in this project)
  success(res, devToken ? { devResetToken: devToken } : null,
    'If the email is registered, a reset link has been created');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await auth.resetPassword(req.body.token, req.body.password);
  success(res, null, 'Password reset successfully');
});
