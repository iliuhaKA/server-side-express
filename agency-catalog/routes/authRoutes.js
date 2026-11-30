const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const { registerValidation, loginValidation, handleValidation } = require('../middleware/validation');
const auth = require('../controllers/authController');

router.get('/register', auth.showRegister);
router.post('/register', registerValidation, handleValidation('auth/register', 'values'), auth.register);
router.get('/login', auth.showLogin);
router.post('/login', loginValidation, handleValidation('auth/login', 'values'), auth.login);
router.post('/logout', isAuthenticated, auth.logout);
router.get('/profile', isAuthenticated, auth.profile);

module.exports = router;
