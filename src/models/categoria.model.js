const db = require('../config/database');

const Categoria = {
  
  // Consulta 1:
  create: (nombre, callback) => {
    const sql = "INSERT INTO categorias (nombre) VALUES (?)";

    db.run(sql, [nombre], callback);
  },

  get: (callback) => {
    const sql = "SELECT * FROM categorias";

    db.all(sql, [], callback);
  }
}

module.exports = Categoria;