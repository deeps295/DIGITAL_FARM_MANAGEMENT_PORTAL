const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { getMrlTests, createMrlTest, getMrlLimits } = require('../controllers/mrlController');
router.use(auth);
router.get('/', getMrlTests);
router.post('/', createMrlTest);
router.get('/limits', getMrlLimits);
module.exports = router;
