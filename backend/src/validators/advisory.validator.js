const Joi = require('joi');

const fields = {
  title: Joi.string().trim().min(5).max(150).required(),
  summary: Joi.string().trim().min(10).max(300).required(),
  content: Joi.string().trim().min(20).max(10000).required(),
  practices: Joi.string().max(5000).allow('', null),
  imageUrl: Joi.string().max(300).allow('', null),
  advisoryCategoryId: Joi.number().integer().positive().required(),
  cropCategoryId: Joi.number().integer().positive().allow(null),
  status: Joi.string().valid('DRAFT', 'PUBLISHED'),
};

exports.createAdvisory = Joi.object({ ...fields, status: fields.status.default('DRAFT') });
exports.updateAdvisory = Joi.object(
  Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.optional()]))
).min(1);
