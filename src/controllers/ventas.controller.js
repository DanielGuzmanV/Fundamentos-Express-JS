const Venta = require('../models/venta.model');

const obtenerHistorialVentas = (req, res, next) => {
  Venta.getAll((err, filas) => {
    if(err) return next(err);

    res.status(200).json({
      mensaje: "Historial de ventas obtenidos",
      cantidad: filas.length,
      datos: filas
    })
  })
}

module.exports = {
  obtenerHistorialVentas
};
