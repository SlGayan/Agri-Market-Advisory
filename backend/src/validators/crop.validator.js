const Joi = require('joi');

const fields = {
  cropId: Joi.number().integer().positive().required(),
  title: Joi.string().trim().min(3).max(120).required(),
  description: Joi.string().max(1000).allow('', null),
  pricePerKg: Joi.number().positive().max(1000000).required(),
  quantityKg: Joi.number().min(0).max(10000000).required(),
  district: Joi.string().trim().max(60).required(),
  location: Joi.string().trim().max(120).allow('', null),
  imageUrl: Joi.string().max(300).allow('', null),
  status: Joi.string().valid('AVAILABLE', 'OUT_OF_STOCK', 'INACTIVE'),
};

exports.createListing = Joi.object({ ...fields, status: fields.status.default('AVAILABLE') });

exports.updateListing = Joi.object(
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.optional()]))
).min(1);
