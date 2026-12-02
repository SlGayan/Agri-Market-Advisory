const Joi = require('joi');

const password = Joi.string()
  .min(8)
  .max(72)
  .pattern(/[A-Za-z]/)
  .pattern(/[0-9]/)
  .messages({ 'string.pattern.base': 'Password must contain letters and numbers' });

const phone = Joi.string().pattern(/^[0-9+\-\s]{9,15}$/).allow('', null).messages({
  'string.pattern.base': 'Phone number is not valid',
});

exports.register = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: password.required(),
  phone,
  role: Joi.string().valid('FARMER', 'BUYER').default('FARMER'),
  district: Joi.string().max(60).allow('', null),
});

exports.login = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

exports.forgotPassword = Joi.object({ email: Joi.string().email().lowercase().required() });

exports.resetPassword = Joi.object({ token: Joi.string().required(), password: password.required() });

// Admin creates any role (OFFICER / ADMIN accounts are created here, not by public registration)
exports.adminCreateUser = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: password.required(),
  phone,
  role: Joi.string().valid('ADMIN', 'FARMER', 'BUYER', 'OFFICER').required(),
});

exports.updateUser = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  phone,
  farmName: Joi.string().max(100).allow('', null),
  businessName: Joi.string().max(100).allow('', null),
  designation: Joi.string().max(100).allow('', null),
  office: Joi.string().max(100).allow('', null),
  district: Joi.string().max(60).allow('', null),
  address: Joi.string().max(200).allow('', null),
  bio: Joi.string().max(500).allow('', null),
  status: Joi.string().valid('ACTIVE', 'SUSPENDED', 'REJECTED', 'PENDING'), // admin only (checked in service)
}).min(1);
