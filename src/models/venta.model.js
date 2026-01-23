const db = require('../config/database');

const Venta = {
  // Guardar el registro de la venta
  create: (datos, callback) => {
    const {producto_id, cantidad, precio_unidad, total} = datos;
    const sql = `INSERT INTO ventas (producto_id, cantidad, precio_unidad, total) VALUES (?, ?, ?, ?)`;

    db.run(sql, [producto_id, cantidad, precio_unidad, total], callback);
  },

  // consulta para obtener todas las ventas realizadas
  getAll: (callback) => {
    const sql = `
      SELECT 
        v.id,
        v.fecha,
        v.cantidad,
        v.precio_unidad,
        v.total,
        p.nombre AS producto
      FROM ventas v
      JOIN productos p ON v.producto_id = p.id
      ORDER BY v.fecha DESC
    `;
    db.all(sql, [], callback);
  }
}

module.exports = Venta;
