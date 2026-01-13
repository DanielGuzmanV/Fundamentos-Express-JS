// Importacion de la libreria Express
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000; // Puerto donde se escuchara el servidor

console.log('Clave secreta:', process.env.CLAVE_SUPER_SECRETA);

// Simulacion de una base de datos de usaurios:
let usuarios = [
  { id: 1, nombre: "Manuel", profesion: "Programador" },
  { id: 2, nombre: "Marcos", profesion: "Diseñador" },
  { id: 3, nombre: "Pedro", profesion: "Tester" },
];

// ==============================================================

// Configuracion para recibir JSON en el cuerpo de la peticion
app.use(express.json());

// Middleware de registro (Global)
app.use((req, res, next) => {
  const fecha = new Date().toLocaleString();
  console.log(`-- Pasando por el filtro 1 (Logger) --`);
  console.log(`[${fecha}] Peticion recibida: ${req.method} en la ruta ${req.url}`)

  next();
})

// Middleware 2: verificador de tipo de datos, deja pasar si el cliente envio algo
const validarContenido = (req, res, next) => {
  console.log(`-- Pasando por el filtro 2 (Validador) --`);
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

// Middleware para capturar errores de sintaxis en JSON
app.use((err, req, res, next) => {
  if(err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: "JSON mal formado. Revisa las comillas dobles o comas"
    })
  }
})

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

// Ejemplos:
// Ruta para VER todos los usarios:
app.get('/usuarios', (req, res) => {
  res.status(200).json(usuarios);
})

// Funcion middleware (Local)
const revisarClave = (req, res, next) => {
  const clave = req.headers['auth-token'];
  if(clave === '123456') {
    next();
  } else {
    res.status(401).json({
      error: "No tienes permisos. Clave incorrecta"
    });
  }
}

// Ruta para BORRAR un usuario por ID
app.delete('/usuarios/:id', revisarClave, (req, res) => {
  const idABorrar = parseInt(req.params.id);

  const inicialLength = usuarios.length;
  usuarios = usuarios.filter(user => user.id !== idABorrar);
  
  if(usuarios.length === inicialLength) {
    return res.status(404).json({
      error: "Usuario no encontrado",
    });
  }

  res.status(200).json({
    mensaje: `Usuario ${idABorrar} eliminado`, 
    listaActualizada: usuarios
  })
})

// Ruta para ACTUALIZAR un usuario 
app.put('/usuarios/:id', (req, res) => {
  const idAEditar = parseInt(req.params.id);
  const {nombre, profesion} = req.body;

  const indice = usuarios.findIndex(user => user.id === idAEditar);

  if(indice === -1) {
    return res.status(404).json({error: "Usuario no encontrado"});
  }

  usuarios[indice] = {id: idAEditar, nombre, profesion};
  res.status(200).json({
    mensaje: "Usuario actualizado",
    usuario: usuarios[indice],
  })
})

// Ruta para ACTUALIZACION PARCIAL
app.patch('/usuarios/:id', (req, res) => {
  const idUpdate =parseInt(req.params.id);
  const newDate = req.body;

  const indice = usuarios.findIndex(user => user.id === idUpdate);

  if(indice === -1) return res.status(404).json({
    error: "El usuario no existe"
  });

  usuarios[indice] = { ...usuarios[indice], ...newDate};
  res.status(200).json({
    mensaje: "Usuario editado parcialmente",
    usuario: usuarios[indice]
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
// Pruebas examenes:

// Middleware para validar los libros
const validarLibro = (req, res, next) => {
  const {titulo, autor} = req.body;

  if (!titulo || !autor) {
    return res.status(400).json({
      error: "Datos incompletos",
      esperado: { titulo: "string", autor: "string" },
    });
  }
  next();
}

// Ruta para ver los libros
app.post('/libro', validarLibro, (req, res) => {
  const bodyBook = req.body;

  res.status(201).json({
    mensaje: "Libro recibido con exito",
    libro: bodyBook
  });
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