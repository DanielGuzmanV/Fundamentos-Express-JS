const express = require('express');
const router = express.Router();
const catController = require('../controllers/categorias.controller');

router.post('/', catController.crearCategoria);
router.get('/', catController.obtenerCategoria);

module.exports = router;