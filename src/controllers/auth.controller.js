const Usuario = require('../models/usuario.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registrar = (req, res, next) => {
  const {username, password, rol} = req.body;

  if(!username || !password) {
    return res.status(400).json({error: "Username y password son obligatorios"});
  }

  Usuario.create({username, password, rol}, function(err) {
    if(err) {
      if(err.message.includes("UNIQUE constraint failed")) {
        return res.status(400).json({ error: "El nombre de usuario ya existe"});
      }
      return next(err);
    }

    res.status(201).json({
      mensaje: "Usuario registrado con exito",
      usuario: { username, rol: rol || 'vendedor'}
    })
  })
}

const login = (req, res, next) => {
  const {username, password } = req.body;

  if(!username || !password) {
    return res.status(400).json({ error: "Username y password obligatorios"});
  }

  // 1. Buscamos si el usuario existe
  Usuario.getByUsername(username, (err, usuario) => {
    if(err) return next(err);
    if(!usuario) {
      return res.status(401).json({ error: "Credenciales incorrectas"});
    }

    // Comparamos la contraseña enviada con el hash de la DB
    bcrypt.compare(password, usuario.password, (err, coinciden) => {
      if(err) return next(err);
      if(!coinciden) {
        return res.status(401).json({ error: "Credenciales incorrectas"});
      }

      if(coinciden) {
        const token = jwt.sign(
          { id: usuario.id, username: usuario.username, rol: usuario.rol },
          process.env.JWT_SECRET,
          { expiresIn: '2h' }
        );
        res.status(200).json({
          mensaje: "Login exitoso",
          usuario: {
            id: usuario.id,
            username: usuario.username,
            rol: usuario.rol
          },
          token: token
        })
      }
    })
  })
}

module.exports = { registrar, login };