const Joi = require('joi');

exports.createPrice = Joi.object({
  cropId: Joi.number().integer().positive().required(),
  marketId: Joi.number().integer().positive().required(),
  pricePerKg: Joi.number().positive().max(1000000).required(),
  unit: Joi.string().max(10).default('kg'),
  source: Joi.string().trim().min(3).max(150).required(),
  recordedDate: Joi.date().iso().max('now').default(() => new Date()),
});

exports.updatePrice = Joi.object({
  cropId: Joi.number().integer().positive(),
  marketId: Joi.number().integer().positive(),
  pricePerKg: Joi.number().positive().max(1000000),
  unit: Joi.string().max(10),
  source: Joi.string().trim().min(3).max(150),
  recordedDate: Joi.date().iso().max('now'),
}).min(1);

exports.market = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  district: Joi.string().trim().min(2).max(60).required(),
});
