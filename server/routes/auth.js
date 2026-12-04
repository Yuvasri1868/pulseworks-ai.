const router = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');

router.post('/signup', c.signup);
router.post('/login', c.login);
router.post('/logout', protect, c.logout);
router.get('/me', protect, c.me);

module.exports = router;
