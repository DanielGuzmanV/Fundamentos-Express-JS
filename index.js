// Importacion de la libreria Express
require('dotenv').config();
const express = require('express');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000; // Puerto donde se escuchara el servidor


// Configuracion para recibir JSON en el cuerpo de la peticion
app.use(express.json());

// Middleware 1: de registro (Global)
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
app.get('/status', (req, res) => {
  res.status(200).json({
    mensaje: "El servicdor esta encendido",
    puerto: PORT,
  })
})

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

// Ruta para guardar los libros
app.post("/save-libros", validarLibro, (req, res) => {
  const { titulo, autor } = req.body;

  // La orden SQL para insertar
  const sql = `INSERT INTO libros (titulo, autor) VALUES (?, ?)`;

  // Ejecutamos la orden
  db.run(sql, [titulo, autor], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      mensaje: "Libro guardado en la base de datos",
      id: this.lastID,
      libro: { titulo, autor },
    });
  });
});

// Ruta para obtener todos los libros
app.get('/libros', (req, res) => {
  const sql = "SELECT * FROM libros"; 

  db.all(sql, [], (err, filas) => {
    if(err) {
      return res.status(500).json({error: err.message});
    }

    if(filas.length === 0) {
      return res.status(400).json({nota: "No hay ningun libro guardado por ahora"})
    }
    res.json({
      mensaje: "Libros obtenidos con exito",
      cantidad: filas.length,
      datos: filas
    })
  })
})

// Ruta para obtener un libro
app.get('/libros/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM libros WHERE id = ?';

  db.get(sql, [id], (err, fila) => {
    if(err) {
      return res.status(500).json({error: err.message});
    }
    if(!fila) {
      return res.status(404).json({mensaje: `El libro con el ID: ${id} no existe`});
    }

    res.status(200).json({
      mensaje: "Libro encontrado",
      datos: fila,
    })
  })
})

// Ruta para actualizar todo
app.put('/put-libros/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, autor } = req.body;

  if(!titulo || !autor) {
    return res.status(400).json({ error: "Debes enviar titulo y autor"});
  }

  const sql = `UPDATE libros SET titulo = ?, autor = ? WHERE id = ?`;

  db.run(sql, [titulo, autor, id], function(err) {
    if(err) return res.status(500).json({ error: err.message});
    if(this.changes === 0) return res.status(404).json({error: "Libro no encontrado"});
  
    res.json({
      mensaje: "Libro actualizado totalmente",
      id,
      titulo,
      autor
    })
  })
})

// Ruta para actualizacion parcial
app.patch('/patch-libros/:id', (req, res) => {
  const { id } = req.params;
  const camposABuscar = req.body;

  const columnas = Object.keys(camposABuscar).map(col => `${col} = ?`).join(', ');
  const valores = Object.values(camposABuscar);
  valores.push(id);

  if(valores.length === 1) {
    return res.status(400).json({ error: "No enviaste datos para actualizar"});
  }

  const sql = `UPDATE libros SET ${columnas} WHERE id = ?`;

  db.run(sql, valores, function(err) {
    if(err) return res.status(500).json({ error: err.message});
    if(this.changes === 0) return res.status(404).json({ error: "Libro no encontrado"});

    res.json({
      mensaje: "Libro actualizado parcialmente",
      campos_editados: camposABuscar
    })
  })

})

// Ruta para eliminar un libro especifico por ID
app.delete('/libros/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM libros WHERE id = ?';

  db.run(sql, id, function(err) {
    if(err) {
      return res.status(500).json({error: err.message});
    }

    // Nos indica cuantas filas se borraron
    if(this.changes === 0) {
      return res.status(404).json({mensaje: "El libro no existe"});
    }

    res.status(200).json({
      mensaje: `Libro con ID ${id} eliminado correctamente`,
      filas_afectadas: this.changes
    });
  });
});

// Ruta para eliminar Todos los libros
app.delete('/limpiar-biblioteca', (req, res) => {
  const sql = 'DELETE FROM libros';

  db.run(sql, [], function(err) {
    if(err) {
      return res.status(500).json({error: err.message});
    }

    res.status(200).json({
      mensaje: "Todos los libros han sido eliminados",
      filas_borradas: this.changes
    })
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