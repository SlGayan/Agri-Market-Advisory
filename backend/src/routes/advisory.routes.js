const router = require('express').Router();
const c = require('../controllers/advisory.controller');
const v = require('../validators/advisory.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const staff = [authenticate, authorize('OFFICER', 'ADMIN')];

router.get('/', c.list);
router.get('/manage', ...staff, c.manage); // must be before /:id
router.get('/:id', optionalAuth, c.getOne);
router.post('/', ...staff, validate(v.createAdvisory), c.create);
router.put('/:id', ...staff, validate(v.updateAdvisory), c.update);
router.delete('/:id', ...staff, c.remove);

module.exports = router;
