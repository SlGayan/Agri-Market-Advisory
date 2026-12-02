const router = require('express').Router();
const c = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.use(authenticate);
router.get('/', c.get);
router.get('/reports', authorize('ADMIN'), c.reports);

module.exports = router;
