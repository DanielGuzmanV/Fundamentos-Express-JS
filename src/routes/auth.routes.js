const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// POST /auth/registrar = registramos a los usuarios 
router.post('/registrar', authController.registrar);

// POST /auth/login = login para un usuario
router.post('/login', authController.login);

module.exports = router;