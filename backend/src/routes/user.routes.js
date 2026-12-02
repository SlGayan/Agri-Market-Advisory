const router = require('express').Router();
const c = require('../controllers/user.controller');
const v = require('../validators/auth.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.use(authenticate);
router.get('/', authorize('ADMIN'), c.list);
router.post('/', authorize('ADMIN'), validate(v.adminCreateUser), c.create);
router.get('/:id', c.getOne);
router.put('/:id', validate(v.updateUser), c.update);
router.delete('/:id', authorize('ADMIN'), c.remove);

module.exports = router;
