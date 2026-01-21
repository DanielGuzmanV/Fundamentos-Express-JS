const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');
const { validarProducto } = require('../middlewares/producto.validator');

// Definimos los endpoints:
// GET /productos/ = obtener por precio minimo o nombre
// /productos?orden=caro&limite=3, /productos?pagina=2&limite=5, http://localhost:4000/productos?orden=nombre
router.get('/', productosController.obtenerProductos);

// GET /productos/:id = obtener un producto por su ID
router.get('/:id', productosController.productoID);

// POST /productos = guardar nuevos productos
router.post('/', validarProducto, productosController.crearProducto);

// PATCH /productos/:id/vender = vender un producto disponible
router.patch('/:id/vender', productosController.venderProducto)

// PATCH /productos/:id = actualizar parcialmente un dato
router.patch('/:id', productosController.actualizarParcial)

// PUT /productos/:id = editar un producto por el ID
router.put('/:id', validarProducto, productosController.editarProducto);

// DELETE /productos/:id = ocultar un producto por el ID
router.delete('/:id', productosController.ocultarProducto);

// DELETE /productos/:id/delete = elimina completamente el elemento de la db
router.delete('/:id/delete', productosController.eliminarProducto)

// PATCH /productos/:id/restore = restaura un producto oculto
router.patch('/:id/restore', productosController.restaurarProducto)

module.exports = router;