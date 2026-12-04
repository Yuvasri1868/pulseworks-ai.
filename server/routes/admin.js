const router = require('express').Router();
const { protect, requireRole } = require('../middleware/auth');
const c = require('../controllers/adminController');

router.get('/users', protect, requireRole('admin'), c.listUsers);

module.exports = router;
