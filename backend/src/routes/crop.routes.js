const router = require('express').Router();
const c = require('../controllers/crop.controller');
const v = require('../validators/crop.validator');
const { validate } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/', c.list);
router.get('/mine', authenticate, authorize('FARMER'), c.mine); // must be before /:id
router.get('/:id', c.getOne);
router.post('/', authenticate, authorize('FARMER'), validate(v.createListing), c.create);
router.put('/:id', authenticate, authorize('FARMER', 'ADMIN'), validate(v.updateListing), c.update);
router.delete('/:id', authenticate, authorize('FARMER', 'ADMIN'), c.remove);

module.exports = router;
