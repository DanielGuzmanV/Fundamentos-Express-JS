const db = require('../config/database');

// Obtener productos por el nombre, precio minimo y todos
const obtenerProductos = (req, res) => {
  const { min_precio, nombre, orden, limite, pagina } = req.query;

  let sql = "SELECT * FROM productos WHERE 1=1";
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
    if(err) return res.status(500).json({error: err.message});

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
const productoID = (req, res) => {
  const {id} = req.params;
  const sql = "SELECT * FROM productos WHERE id = ?";

  db.get(sql, [id], (err, fila) => {
    if(err) return res.status(500).json({ error: err.message});
    if(!fila) return res.status(404).json({mensaje: "Producto no encontrado"});

    res.status(200).json({
      mensaje: "Producto encontrado",
      datos: fila
    })
  })
}

// Guardar un nuevo producto
const crearProducto = (req, res) => {
  const { nombre, precio, stock } = req.body;
  const sql = `INSERT INTO productos (nombre, precio, stock ) VALUES (?, ?, ?)`;
  
  db.run(sql, [nombre, precio, stock], function(err) {
    if(err) return res.status(500).json({ error: err.message});
    
    res.status(200).json({
      mensaje: "Producto guardado con exito!",
      id: this.lastID,
      producto: { nombre, precio, stock }
    })
  })
}

// Vender un producto
const venderProducto = (req, res) => {
  const {id} = req.params;
  const sqlSearch = "SELECT nombre, stock FROM productos WHERE id = ?";

  db.get(sqlSearch, [id], (err, producto) => {
    if(err) return res.status(500).json({ error: err.message});
    if(!producto) return res.status(404).json({mensaje: "Producto no encontrado"});
    if(producto.stock <= 0) {
      return res.status(400).json({
        mensaje: "Venta fallida",
        error: `Stock no disponible de ${producto.nombre} (quedan 0 unidades)`
      });
    }
  
    const sqlVender = "UPDATE productos SET stock = stock - 1 WHERE id = ?";
    db.run(sqlVender, [id], function(err) {
      if(err) return res.status(500).json({error: err.message});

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
const editarProducto = (req, res) => {
  const {id} = req.params;
  const { nombre, precio, stock } = req.body;

  const sql = "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?";

  db.run(sql, [nombre, precio, stock, id], (err, fila) => {
    if(err) return res.status(500).json({error: err.message});

    if(this.changes === 0) return res.status(404).json({ mensaje: "Producto no encontrado para editar"});

    res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      id: id,
      datos_Editados: { nombre, precio, stock}
    })
  })
}

// Actualizacion parcial de un producto
const actualizarParcial = (req, res) => {
  const { id } = req.params;
  const campos = req.body;

  const keys = Object.keys(campos);
  if(keys.length === 0) return res.status(400).json({error: "Nada que actualizar"});

  const setSql = keys.map(key => `${key} = ?`).join(", ");
  const valores = Object.values(campos);
  valores.push(id);

  const sql = `UPDATE productos SET ${setSql} WHERE id = ?`;

  db.run(sql, valores, function(err) {
    if(err) return res.status(500).json({error: err.message});
    if(this.changes === 0) return res.status(404).json({mensaje: "No se encontro el producto"});

    res.status(200).json({ 
      mensaje: "Producto actualizado",
      campos_cambiados: campos
    })
  })
}

// ELiminar un producto
const eliminarProducto = (req, res) => {
  const {id} = req.params;
  const sqlBuscar = "SELECT * FROM productos WHERE id = ?";

  db.get(sqlBuscar, [id],  (err, producto) => {
    if(err) res.status(500).json({error: err.message});
    if(!producto) return res.status(404).json({mensaje: "No se encontro el producto para eliminar"})
    
    const { nombre, precio, stock } = producto;
      
    const sqlBorrar = "DELETE FROM productos WHERE id = ?";

    db.run(sqlBorrar, [id], function(err) {
      if(err) return res.status(500).json({error: err.message});
  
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