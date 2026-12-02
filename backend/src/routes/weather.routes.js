const router = require('express').Router();
const c = require('../controllers/weather.controller');

router.get('/locations', c.locations);
router.get('/current', c.current);
router.get('/forecast', c.forecast);

module.exports = router;
