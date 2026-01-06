// Importacion de la libreria Express
const express = require('express');
const app = express();

// Puerto donde se escuchara el servidor
const PORT = 3000;

// Primera ruta (Endpoint)
app.get('/', (req, res) => {
  res.send('Hola! El servidor esta funcionando correctamente');
});

// Encendemos
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
})