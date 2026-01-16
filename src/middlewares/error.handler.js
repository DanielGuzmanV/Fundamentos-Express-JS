const errorHandler = (err, req, res, next) => {
  console.error("--- ERROR DETECTADO ---");
  console.error(err.stack);

  res.status(err.status || 500).json({
    error: "Ocurrio un error en el servidor",
    mensaje: err.mensaje || "Error interno",
  });
}

module.exports = errorHandler;