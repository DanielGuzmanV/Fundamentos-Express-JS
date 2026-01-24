const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if(!token) {
    return res.status(401).json({ error: "Acceso denegado. No hay token"});
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, usuario) => {
    if(err) return res.status(403).json({ error: "Token invalido o expirado"});

    req.usuario = usuario;
    next();
  })
}

module.exports = { verificarToken };