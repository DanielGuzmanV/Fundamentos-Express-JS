// Importacion de la libreria Express
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000; // Puerto donde se escuchara el servidor

// Importacion de rutas:
const productosRoutes = require('./src/routes/productos.routes');
const categoriasRoutes = require('./src/routes/categorias.routes');
const ventasRoutes = require('./src/routes/ventas.routes');
const authRoutes = require('./src/routes/auth.routes');

// Importacion de middlewares:
const {logger, jsonSyntaxError, validarContenido} = require('./src/middlewares/app.middlewares')
const errorHandler = require('./src/middlewares/error.handler');

// Configuracion para recibir JSON en el cuerpo de la peticion
app.use(express.json());

// Middleware de registro (Global)
app.use(logger);

// Middleware para capturar errores de sintaxis en JSON
app.use(jsonSyntaxError);

// Middleware verificador de tipo de datos, deja pasar si el cliente envio algo

app.use(validarContenido);

// Todas las rutas
app.use('/productos', productosRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/ventas', ventasRoutes);
app.use('/auth', authRoutes);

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