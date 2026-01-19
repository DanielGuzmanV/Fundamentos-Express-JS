// Importacion de la libreria Express
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000; // Puerto donde se escuchara el servidor

// Importacion de rutas:
const productosRoutes = require('./src/routes/productos.routes');
const categoriasRoutes = require('./src/routes/categorias.routes');
const errorHandler = require('./src/middlewares/error.handler');

// Configuracion para recibir JSON en el cuerpo de la peticion
app.use(express.json());

// Middleware de registro (Global)
app.use((req, res, next) => {
  const fecha = new Date().toLocaleString();
  console.log(`[${fecha}] Peticion recibida: ${req.method} en la ruta ${req.url}`)

  next();
})

// Middleware para capturar errores de sintaxis en JSON
app.use((err, req, res, next) => {
  if(err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: "JSON mal formado. Revisa las comillas dobles o comas"
    })
  }
})

// Middleware verificador de tipo de datos, deja pasar si el cliente envio algo
const validarContenido = (req, res, next) => {
  if((req.method === 'POST' || req.method === 'PUT') && 
    (!req.body || Object.keys(req.body).length === 0)) {
    return res.status(400).json({
      error: "El cuerpo de la peticion no puede estar vacio",
    })
  }
  next();
}

// Usamos el validor de forma global para todas las rutas:
app.use(validarContenido);

// Todas las rutas
app.use('/productos', productosRoutes);
app.use('/categorias', categoriasRoutes);

// ====================================================================
// 1. Ruta GET para lectura simple
app.get('/status', (req, res) => {
  res.status(200).json({
    mensaje: "El servicdor esta encendido",
    puerto: PORT,
  })
})

// Primera ruta (Endpoint)
app.get('/', (req, res) => {
  res.send('El servidor esta funcionando correctamente');
});

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    mensaje: `La direccion ${req.originalUrl} no existe en este servidor`,
    sugerencia: "Verifica el metodo (GET/POST) y la ortografia de la URL"
  })
})

// Middleware de manejo de errores global
app.use(errorHandler);

// ====== Encendemos el servidor =======
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
})