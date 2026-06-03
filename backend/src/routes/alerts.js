const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { getAlerts, markRead, markAllRead } = require('../controllers/alertController');
router.use(auth);
router.get('/', getAlerts);
router.put('/:id/read', markRead);
router.put('/read-all', markAllRead);
module.exports = router;
