// Importacion de la libreria Express
const express = require('express');
const app = express();
const PORT = 3000; // Puerto donde se escuchara el servidor

// Configuracion para recibir JSON en el cuerpo de la peticion
app.use(express.json());

// 1. Ruta GET para lectura simple
app.get('/estado', (req, res) => {
  res.status(200).json({
    mensaje: "El servicdor esta encendido",
    puerto: PORT,
  })
})

// 2. Ruta GET con parametros 
app.get('/persona/:id', (req, res) => {
  const idPersona = req.params.id;
  res.status(200).json({
    busqueda: `Buscando datos de la persona con ID: ${idPersona}`,
    resultado: "Datos encontrados (ejemplo)",
  })
})

// 3. Ruta POST recibir JSON y enviarlo
app.post('/datos', (req, res) => {
  const cuerpo = req.body;
  console.log("He recibido estos datos:", cuerpo);

  if(!cuerpo.nombre){
    return res.status(400).json({
      error: "Falta el nombre de la persona"
    });
  }

  res.status(201).json({
    mensaje: "Datos recibidos con exito",
    tu_nombre_es: cuerpo.nombre
  })
})

// Primera ruta (Endpoint)
app.get('/', (req, res) => {
  res.send('El servidor esta funcionando correctamente');
});

// Encendemos el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
})