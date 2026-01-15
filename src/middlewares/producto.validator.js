// Validar un producto que se quiere guardar
const validarProducto = (req, res, next) => {
  const { precio, stock, nombre } = req.body;

  if (!precio || stock === undefined || !nombre) {
    return res.status(400).json({
      error: "Datos incompletos",
      esperado: { nombre: "string", precio: "number", stock: "number" },
    });
  }

  if (precio <= 0)
    return res
      .status(400)
      .json({ error: "El precio tiene que ser mayor a cero" });
  if (stock < 0)
    return res.status(400).json({ error: "El stock no puede ser negativo" });

  next();
};

module.exports = { validarProducto };