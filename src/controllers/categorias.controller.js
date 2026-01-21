const Categoria = require('../models/categoria.model');

const crearCategoria = (req, res, next) => {
  const { nombre } = req.body;

  Categoria.create(nombre, function(err) {
    if(err) return next(err);

    res.status(201).json({
      mensaje: "Categoria creada",
      id: this.lastID,
      nombre
    })
  })
}

const obtenerCategoria = (req, res, next) => {
  Categoria.get((err, filas) => {
    if(err) return next(err);

    res.json(filas);
  })
}

module.exports = { crearCategoria, obtenerCategoria };