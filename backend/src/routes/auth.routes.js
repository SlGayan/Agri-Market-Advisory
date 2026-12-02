const router = require('express').Router();
const c = require('../controllers/auth.controller');
const v = require('../validators/auth.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/register', validate(v.register), c.register);
router.post('/login', validate(v.login), c.login);
router.get('/me', authenticate, c.me);
router.post('/forgot-password', validate(v.forgotPassword), c.forgotPassword);
router.post('/reset-password', validate(v.resetPassword), c.resetPassword);

module.exports = router;
