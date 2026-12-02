const router = require('express').Router();
const c = require('../controllers/market.controller');
const v = require('../validators/market.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const staff = [authenticate, authorize('ADMIN', 'OFFICER')];

router.get('/', c.list);
router.get('/latest', c.latest);
router.get('/trend', c.trend);
router.get('/compare', c.compare);
router.get('/:id', c.getOne);
router.post('/', ...staff, validate(v.createPrice), c.create);
router.put('/:id', ...staff, validate(v.updatePrice), c.update);
router.delete('/:id', ...staff, c.remove);

module.exports = router;
