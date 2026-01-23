const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventas.controller');

// GET /ventas = obtenemos todas las ventas
router.get('/', ventasController.obtenerHistorialVentas);

module.exports = router;