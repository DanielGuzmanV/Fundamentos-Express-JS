const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');
const { validarProducto } = require('../middlewares/producto.validator');

// Definimos los endpoints:
// GET /productos/ = obtener por precio minimo o nombre
router.get('/', productosController.obtenerProductos);

// GET /productos/:id = obtener un producto por su ID
router.get('/:id', productosController.productoID);

// POST /productos/save = guardar nuevos productos
router.post('/', validarProducto, productosController.crearProducto);

// PATCH /productos/:id/vender = vender un producto disponible
router.patch('/:id/vender', productosController.venderProducto)

// PUT /productos/:id = editar un producto por el ID
router.put('/:id', validarProducto, productosController.editarProducto);

// DELETE /productos/:id = eliminar un producto por el ID
router.delete('/:id', productosController.eliminarProducto);

module.exports = router;