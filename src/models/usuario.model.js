const db = require('../config/database');
const bcrypt = require('bcrypt');

const Usuario = {

  // Crear un nuevo usuario
  create: async(datos, callback) => {
    const {username, password, rol} = datos;

    try {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      const sql = "INSERT INTO usuarios (username, password, rol) VALUES (?, ?, ?)";
      db.run(sql, [username, hashedPassword, rol || 'vendedor'], callback);
    } catch (err) {
      callback(err);
    }
  },

  // Buscar al usuario para el login
  getByUsername: (username, callback) => {
    const sql = "SELECT * FROM usuarios WHERE username = ?";
    db.get(sql, [username], callback);
  }
};

module.exports = Usuario;