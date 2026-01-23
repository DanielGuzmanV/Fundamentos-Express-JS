// Middleware de registro (Global)
const logger = (req, res, next) => {
  const fecha = new Date().toLocaleString();
  console.log(
    `[${fecha}] Peticion recibida: ${req.method} en la ruta ${req.url}`,
  );
  next();
};

// Middleware para capturar errores de sintaxis en JSON
const jsonSyntaxError = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "JSON mal formado. Revisa las comillas dobles o comas",
    });
  }
  next(err);
}

// Middleware verificador de tipo de datos, deja pasar si el cliente envio algo
const validarContenido = (req, res, next) => {
  if (
    (req.method === "POST" || req.method === "PUT") &&
    (!req.body || Object.keys(req.body).length === 0)
  ) {
    return res.status(400).json({
      error: "El cuerpo de la peticion no puede estar vacio",
    });
  }
  next();
}

module.exports = {
  logger,
  jsonSyntaxError,
  validarContenido,
}