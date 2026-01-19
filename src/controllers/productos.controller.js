const db = require('../config/database');

// Obtener productos por el nombre, precio minimo y todos
const obtenerProductos = (req, res, next) => {
  const { min_precio, nombre, orden, limite, pagina } = req.query;

  let sql = `
    SELECT
      p.id,
      p.nombre,
      p.precio,
      p.stock,
      c.nombre AS categoria
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.activo = 1
  `;
  let parametros = [];

  // filtros:
  if(min_precio) {
    sql += " AND precio >= ?";
    parametros.push(min_precio);
  }

  if(nombre) {
    sql += " AND nombre LIKE ?";
    parametros.push(`${nombre}%`);
  }

  // Ordenamientos:
  if(orden === 'caro') sql += " ORDER BY precio DESC";
  if(orden === 'barato') sql += " ORDER BY precio ASC";
  if(orden === 'nombre') sql += " ORDER BY nombre ASC";

  // Paginacion
  const resPorPagina = parseInt(limite) || 5;
  const offset = ((parseInt(pagina) || 1) - 1) * resPorPagina;

  sql += " LIMIT ? OFFSET ?";
  parametros.push(resPorPagina, offset)

  db.all(sql, parametros, (err, filas) => {
    if(err) return next(err);

    const mensaje = filas.length > 0
        ? "Productos obtenidos: "
        : "No se encontraron productos";

    res.status(200).json({
      mensaje: mensaje,
      pagina_actual: parseInt(pagina) || 1,
      cantidad_en_pagina: filas.length,
      datos: filas
    });
  })
}

// Obtener productos por el ID
const productoID = (req, res, next) => {
  const {id} = req.params;
  const sql = `
    SELECT p.*, c.nombre AS categoria
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.id = ? AND p.activo = 1`;

  db.get(sql, [id], (err, fila) => {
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
  const { nombre, precio, stock, categoria_id } = req.body;
  const sql = `INSERT INTO productos (nombre, precio, stock, categoria_id ) VALUES (?, ?, ?, ?)`;
  
  db.run(sql, [nombre, precio, stock, categoria_id], function(err) {
    if(err) return next(err);
    
    res.status(200).json({
      mensaje: "Producto guardado con exito!",
      id: this.lastID,
      producto: { nombre, precio, stock, categoria_id }
    })
  })
}

// Vender un producto
const venderProducto = (req, res, next) => {
  const {id} = req.params;
  const sqlSearch = "SELECT nombre, stock FROM productos WHERE id = ? AND activo = 1";

  db.get(sqlSearch, [id], (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({mensaje: "Producto no encontrado"});
    if(producto.stock <= 0) {
      return res.status(400).json({
        mensaje: "Venta fallida",
        error: `Stock no disponible de ${producto.nombre} (quedan 0 unidades)`
      });
    }
  
    const sqlVender = "UPDATE productos SET stock = stock - 1 WHERE id = ? AND activo = 1";
    db.run(sqlVender, [id], function(err) {
      if(err) return next(err);

      res.json({
        mensaje: "Venta realizada con exito",
        id_producto: id,
        producto: producto.nombre,
        stock_restante: producto.stock - 1,
      })
    })

  })
}

// Editar un producto
const editarProducto = (req, res, next) => {
  const {id} = req.params;
  const { nombre, precio, stock, categoria_id } = req.body;

  const sql = "UPDATE productos SET nombre = ?, precio = ?, stock = ?, categoria_id = ? WHERE id = ? AND activo = 1";

  db.run(sql, [nombre, precio, stock, categoria_id, id], function(err) {
    if(err) return next(err);

    if(this.changes === 0) return res.status(404).json({ mensaje: "Producto no encontrado para editar"});

    res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      id: id,
      datos_Editados: { nombre, precio, stock}
    })
  })
}

// Actualizacion parcial de un producto
const actualizarParcial = (req, res, next) => {
  const { id } = req.params;
  const campos = req.body;

  const keys = Object.keys(campos);
  if(keys.length === 0) return res.status(400).json({error: "Nada que actualizar"});

  const setSql = keys.map(key => `${key} = ?`).join(", ");
  const valores = Object.values(campos);
  valores.push(id);

  const sql = `UPDATE productos SET ${setSql} WHERE id = ? AND activo = 1`;

  db.run(sql, valores, function(err) {
    if(err) return next(err);
    if(this.changes === 0) return res.status(404).json({mensaje: "No se encontro el producto"});

    res.status(200).json({ 
      mensaje: "Producto actualizado",
      campos_cambiados: campos
    })
  })
}

// ELiminar un producto
const eliminarProducto = (req, res, next) => {
  const {id} = req.params;
  const sqlBuscar = "SELECT * FROM productos WHERE id = ? AND activo = 1";

  db.get(sqlBuscar, [id],  (err, producto) => {
    if(err) return next(err);
    if(!producto) return res.status(404).json({mensaje: "Producto no encontrado o ya eliminado"});
    
    const { nombre, precio, stock } = producto;
      
    const sqlBorrar = "UPDATE productos SET activo = 0 WHERE id = ?";

    db.run(sqlBorrar, [id], function(err) {
      if(err) return next(err);
  
      res.json({
        mensaje: "Producto eliminado con exito",
        id_eliminado: id,
        datos_eliminados: {nombre, precio, stock}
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
  eliminarProducto,
  actualizarParcial,
}