const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { getDashboard, getUsers, deleteUser } = require('../controllers/dashboardController');
router.use(auth);
router.get('/dashboard', getDashboard);
router.get('/users', requireRole('ADMIN'), getUsers);
router.delete('/users/:id', requireRole('ADMIN'), deleteUser);
module.exports = router;
