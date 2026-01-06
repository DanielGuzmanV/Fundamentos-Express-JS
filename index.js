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

// Validacion de un perfil y logica de respuesta
app.post('/registro-perfil', (req, res) => {
  const {nombre, edad, profesion} = req.body;

  // 1. Validacion de existencia
  if(!nombre || !edad || !profesion) {
    return res.status(400).json({
      error: "Datos incompletos",
      esperado: {nombre: "string", edad: "number", profesion: "string"}
    });
  }

  // 2. Logica de negocio
  if(edad < 18) {
    return res.status(403).json({
      mensaje: `Lo siento ${nombre}, el acceso a la profesion de ${profesion} es solo para adultos`,
      categoria: "Menor de edad"
    });
  }

  res.status(201).json({
    mensaje: "Perfil procesado con exito",
    perfil: {
      usuario: nombre,
      edad: edad,
      rango: "Adulto profesional",
      oficio: profesion,
    }
  })
})

// ================================================================

// Primera ruta (Endpoint)
app.get('/', (req, res) => {
  res.send('El servidor esta funcionando correctamente');
});

// ====== Encendemos el servidor =======
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
})