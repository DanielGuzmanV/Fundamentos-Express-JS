const db = require('../config/database');

const crearCategoria = (req, res, next) => {
  const { nombre } = req.body;
  const sql = "INSERT INTO categorias (nombre) VALUES (?)";

  db.run(sql, [nombre], function(err) {
    if(err) return next(err);
    res.status(201).json({
      mensaje: "Categoria creada",
      id: this.lastID,
      nombre
    })
  })
}

const obtenerCategoria = (req, res, next) => {
  const sql = "SELECT * FROM categorias";
  db.all(sql, [], (err, filas) => {
    if(err) return next(err);
    res.json(filas);
  })
}

module.exports = { crearCategoria, obtenerCategoria };