const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventas.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

// GET /ventas = obtenemos todas las ventas
router.get('/', verificarToken, ventasController.obtenerHistorialVentas);

module.exports = router;