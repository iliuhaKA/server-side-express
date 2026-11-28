const express = require('express');
const { showRegister, register, showLogin, login, logout, profile } = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');
const { registerValidation, loginValidation, handleValidation } = require('../middleware/validation');

const router = express.Router();

router.get('/register', showRegister);
router.post('/register', registerValidation, handleValidation('auth/register', 'values'), register);
router.get('/login', showLogin);
router.post('/login', loginValidation, handleValidation('auth/login', 'values'), login);
router.post('/logout', isAuthenticated, logout);
router.get('/profile', isAuthenticated, profile);

module.exports = router;