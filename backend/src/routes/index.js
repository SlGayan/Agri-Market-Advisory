// All remaining resource routes plus the mounting of every router under /api
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const catalog = require('../controllers/catalog.controller');
const market = require('../controllers/market.controller');
const announcement = require('../controllers/announcement.controller');
const notification = require('../controllers/notification.controller');
const upload = require('../controllers/upload.controller');
const misc = require('../validators/misc.validator');
const mv = require('../validators/market.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

router.use('/auth', authLimiter, require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/crops', require('./crop.routes'));
router.use('/market-prices', require('./market.routes'));
router.use('/advisories', require('./advisory.routes'));
router.use('/weather', require('./weather.routes'));
router.use('/inquiries', require('./inquiry.routes'));
router.use('/dashboard', require('./dashboard.routes'));

const admin = [authenticate, authorize('ADMIN')];
const staff = [authenticate, authorize('ADMIN', 'OFFICER')];

// Crop categories + crop types + advisory categories
router.get('/categories', catalog.listCategories);
router.post('/categories', ...admin, validate(misc.category), catalog.createCategory);
router.put('/categories/:id', ...admin, validate(misc.category), catalog.updateCategory);
router.delete('/categories/:id', ...admin, catalog.removeCategory);

router.get('/crop-types', catalog.listCropTypes);
router.post('/crop-types', ...admin, validate(misc.cropType), catalog.createCropType);
router.put('/crop-types/:id', ...admin, validate(misc.cropType), catalog.updateCropType);
router.delete('/crop-types/:id', ...admin, catalog.removeCropType);

router.get('/advisory-categories', catalog.listAdvisoryCategories);

// Markets
router.get('/markets', market.listMarkets);
router.post('/markets', ...admin, validate(mv.market), market.createMarket);
router.put('/markets/:id', ...admin, validate(mv.market), market.updateMarket);
router.delete('/markets/:id', ...admin, market.removeMarket);

// Announcements
router.get('/announcements', announcement.list);
router.get('/announcements/manage', ...staff, announcement.manage);
router.post('/announcements', ...staff, validate(misc.announcement), announcement.create);
router.put('/announcements/:id', ...staff, validate(misc.announcement), announcement.update);
router.delete('/announcements/:id', ...staff, announcement.remove);

// Notifications
router.get('/notifications', authenticate, notification.list);
router.put('/notifications/read-all', authenticate, notification.markAllRead);
router.put('/notifications/:id/read', authenticate, notification.markRead);

// Image upload (farmers and officers)
router.post('/uploads', authenticate, authorize('FARMER', 'OFFICER', 'ADMIN'), upload.middleware, upload.handle);

module.exports = router;
