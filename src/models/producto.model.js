const db = require('../config/database');

const Producto = {

  // Consulta 1:
  getAll: (filtros, callback) => {
    const { min_precio, nombre, orden, limite, pagina } = filtros;

    let sql = `
      SELECT p.id, p.nombre, p.precio, p.stock, c.nombre AS categoria
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = 1
    `;
    let parametros= [];

    if(min_precio) {
      sql += " AND p.precio >= ?";
      parametros.push(min_precio);
    }

    if(nombre) {
      sql += " AND p.nombre LIKE ?";
      parametros.push(`${nombre}%`);
    }

    if(orden === 'caro') sql += " ORDER BY p.precio DESC";
    else if(orden === 'barato') sql += " ORDER BY p.precio ASC";
    else if(orden === 'nombre') sql += " ORDER BY p.nombre ASC"

    const resPorPagina = parseInt(limite) || 5;
    const offset = ((parseInt(pagina) || 1) - 1) * resPorPagina;

    sql += " LIMIT ? OFFSET ?";
    parametros.push(resPorPagina, offset);

    db.all(sql, parametros, callback);
  },

  // Consulta 2:
  getById: (id, callback) => {
    const sql = `
      SELECT p.*, c.nombre AS categoria
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.id = ? AND p.activo = 1
    `;

    db.get(sql, [id], callback);
  },

  // Consulta 3:
  create: (datos, callback) => {
    const { nombre, precio, stock, categoria_id } = datos;
    const sql = `INSERT INTO productos (nombre, precio, stock, categoria_id ) VALUES (?, ?, ?, ?)`;

    db.run(sql, [nombre, precio, stock, categoria_id], callback)
  },

  // Consulta 4:
  sell: (id, callback) => {
    const sql = "UPDATE productos SET stock = stock - 1 WHERE id = ? AND activo = 1";
  
    db.run(sql, [id], callback);
  },

  // Consulta 5:
  update:(id, datos, callback) => {
    const { nombre, precio, stock, categoria_id } = datos;

    const sql = `
      UPDATE productos SET
      nombre = ?, 
      precio = ?, 
      stock = ?, 
      categoria_id = ?
      WHERE id = ? AND activo = 1
    `;

    db.run(sql, [nombre, precio, stock, categoria_id, id], callback);
  },

  // Consulta 6:
  updatePartial: (id, campos, callback) => {
    const keys = Object.keys(campos);
    if(keys.length === 0) return callback(new Error("No hay campos para actualizar"));

    const setSql = keys.map(key => `${key} = ?`).join(", ");
    const valores = Object.values(campos);
    valores.push(id);

    const sql = `UPDATE productos SET ${setSql} WHERE id = ? AND activo = 1`;
    
    db.run(sql, valores, callback);
  },

  // Consulta 7:
  updateState: (id, callback) => {
    const sql = "UPDATE productos SET activo = 0 WHERE id = ?";

    db.run(sql, [id], callback);
  },

  // Consulta 8:
  delete: (id, callback) => {
    const sql = "DELETE FROM productos WHERE id = ?";
    db.run(sql, [id], callback);
  },

  // Consulta 9:
  getAnyById: (id, callback) => {
    const sql = `
      SELECT p.*, c.nombre AS categoria 
      FROM productos p 
      LEFT JOIN categorias c ON p.categoria_id = c.id 
      WHERE p.id = ?`;
    db.get(sql, [id], callback);
  },

  // Consulta 10:
  restoreState: (id, callback) => {
    const sql = "UPDATE productos SET activo = 1 WHERE id = ?";
    db.run(sql, [id], callback);
  }

};

module.exports = Producto;