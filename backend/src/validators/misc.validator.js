const Joi = require('joi');

exports.createInquiry = Joi.object({
  listingId: Joi.number().integer().positive().required(),
  message: Joi.string().trim().min(5).max(1000).required(),
  quantityKg: Joi.number().positive().max(10000000).allow(null),
});

exports.updateInquiry = Joi.object({
  reply: Joi.string().trim().min(2).max(1000),
  status: Joi.string().valid('PENDING', 'RESPONDED', 'CLOSED'),
}).min(1);

exports.category = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  description: Joi.string().max(300).allow('', null),
});

exports.cropType = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  categoryId: Joi.number().integer().positive().required(),
});

exports.announcement = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),
  content: Joi.string().trim().min(5).max(2000).required(),
  isActive: Joi.boolean().default(true),
});
