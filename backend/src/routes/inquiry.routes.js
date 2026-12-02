const router = require('express').Router();
const c = require('../controllers/inquiry.controller');
const v = require('../validators/misc.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.use(authenticate);
router.get('/', authorize('BUYER', 'FARMER', 'ADMIN'), c.list);
router.post('/', authorize('BUYER'), validate(v.createInquiry), c.create);
router.put('/:id', authorize('FARMER', 'ADMIN'), validate(v.updateInquiry), c.update);
router.delete('/:id', authorize('BUYER', 'ADMIN'), c.remove);

module.exports = router;
