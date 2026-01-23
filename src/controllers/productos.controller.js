const Producto = require("../models/producto.model");
const Venta = require("../models/venta.model");

// Obtener productos por el nombre, precio minimo y todos
const obtenerProductos = (req, res, next) => {
  const filtros = req.query;

  Producto.getAll(filtros, (err, filas) => {
    if(err) return next(err);

    const mensaje = filas.length > 0
      ? "Productos obtenidos: "
      : "No se encontraron productos";
      
    res.status(200).json({
      nota: mensaje,
      pagina_actual: parseInt(req.query.pagina) || 1,
      cantidad_en_pagina: filas.length,
      datos: filas
    });
  })

}

// Obtener productos por el ID
const productoID = (req, res, next) => {
  const { id } = req.params;

  Producto.getById(id, (err, fila) => {
    if(err) return next(err);
    if(!fila) return res.status(404).json({mensaje: "Producto no encontrado"});
  
    res.status(200).json({
      mensaje: "Producto encontrado",
      datos: fila
    })
  })
}

// Guardar un nuevo producto
const crearProducto = (req, res, next) => {
  const datos = req.body;
  
  Producto.create(datos, function(err) {
    if(err) return next(err);

    res.status(201).json({
      mensaje: "Producto guardado con exito!",
      id: this.lastID,
      producto: datos
    });
  })
}

// Vender un producto
const venderProducto = (req, res, next) => {
  const { id } = req.params;

  Producto.getById(id, (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({ mensaje: "Producto no encontrado"});
    
    if (producto.stock <= 0) {
      return res.status(400).json({
        mensaje: "Venta fallida",
        error: `Stock no disponible de ${producto.nombre} (quedan 0 unidades)`,
      });
    }

    Producto.sell(id, function(err) {
      if (err) return next(err);

      const datosVenta = {
        producto_id: id, 
        cantidad: 1, 
        precio_unidad: producto.precio,
        total: producto.precio
      };

      Venta.create(datosVenta, function(err) {
        if(err) return next(err);

        res.json({
          mensaje: "Venta registrada con exito",
          ticket: {
            producto: producto.nombre,
            total: datosVenta.total,
            venta_id: this.lastID
          }
        })
      })
    })
  })
}

// Editar un producto
const editarProducto = (req, res, next) => {
  const { id } = req.params;
  const datos = req.body;

  Producto.update(id, datos, function(err) {
    if(err) return next(err);

    if(this.changes === 0) return res.status(404).json({ mensaje: "Producto no encontrado para editar"});
    
    res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      id: id,
      datos_Editados: datos
    })
  })
}

// Actualizacion parcial de un producto
const actualizarParcial = (req, res, next) => {
  const { id } = req.params;
  const campos = req.body;

  Producto.getById(id, (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({ mensaje: "Producto no encontrado"});

    Producto.updatePartial(id, campos, function(err) {
      if(err) return next(err);
      if(this.changes === 0) return res.status(404).json({mensaje: "No se encontro el producto"});
  
      res.status(200).json({ 
        mensaje: "Producto actualizado",
        id_producto: id,
        producto: producto.nombre,
        campos_cambiados: campos
      })
    })
  })
}

// Ocultar un producto
const ocultarProducto = (req, res, next) => {
  const { id } = req.params;

  Producto.getById(id, (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({mensaje: "Producto no encontrado o ya eliminado"});
    
    Producto.updateState(id, function(err) {
      if(err) return next(err);
    
      res.json({
        mensaje: "Producto ocultado con exito",
        id_eliminado: id,
        datos_eliminados: {
          nombre: producto.nombre,
          precio: producto.precio,
          stock: producto.stock
        }
      })
    })
  })
}

const eliminarProducto = (req, res, next) => {
  const { id } = req.params;

  Producto.getAnyById(id, (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({ mensaje: "El producto no existe"});

    Producto.delete(id, function(err) {
      if(err) return next(err);

      res.status(200).json({
        mensaje: "Producto eliminado permanentemente de la DB",
        id_eliminado: id,
        producto: producto,
      })
    })
  })
}

const restaurarProducto = (req, res, next) => {
  const { id } = req.params;

  Producto.getAnyById(id, (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({ mensaje: "Producto no encontrado"});

    if(producto.activo === 1) {
      return res.status(400).json({ mensaje: "El producto ya está activo, no necesita restauración" });
    }

    Producto.restoreState(id, function(err) {
      if(err) return next(err);

      res.status(200).json({
        mensaje: "Producto restaurado con exito",
        id: id,
        producto: producto.nombre
      })
    })

  })
}

// ===================================================
// Exportaciones
module.exports = { 
  obtenerProductos,
  crearProducto,
  productoID,
  venderProducto,
  editarProducto,
  actualizarParcial,
  ocultarProducto,
  eliminarProducto,
  restaurarProducto,
}