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

// Endpoints de los productos
const validarProducto = (req, res, next) => {
  const {precio, stock, nombre} = req.body;

  if(!precio || stock === undefined || !nombre) {
    return res.status(400).json({
      error: "Datos incompletos",
      esperado: {nombre: "string", precio: "number", stock: "number"}
    })
  }

  if(precio <= 0) return res.status(400).json({error: "El precio tiene que ser mayor a cero"});
  if(stock < 0) return res.status(400).json({error: "El stock no puede ser negativo"});
  
  next();
}

// Ruta para guardar nuevos productos
app.post('/save-productos', validarProducto, (req, res) => {
  const { nombre, precio, stock } = req.body;
  const sql = `INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)`;

  db.run(sql, [nombre, precio, stock], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message, });
    }

    res.status(201).json({
      mensaje: "Producto guardado con exito",
      id: this.lastID,
      producto: { nombre, precio, stock }
    });
  });
});

// Ruta para obtener productos (listas y filtros)
app.get('/productos', (req, res) => {
  const {min_precio, nombre} = req.query;
  let sql = "SELECT * FROM productos WHERE 1=1";
  let parametros = [];

  if(min_precio) {
    sql += " AND precio >= ?";
    parametros.push(min_precio);
  }

  if(nombre) {
    sql += " AND nombre LIKE ?";
    parametros.push(`${nombre}%`);
  }

  db.all(sql, parametros, (err, filas) => {
    if(err) return res.status(500).json({ error: err.message});
    res.json({
      mensaje: "Los productos son:",
      cantidad: filas.length,
      datos: filas,
    })
  })
})

// Ruta para obtener productos (Uno en especifico)
app.get('/productos/:id', (req, res) => {
  const {id} = req.params;
  const sql = "SELECT * FROM productos WHERE id = ?";

  db.get(sql, [id], (err, fila) => {
    if(err) return res.status(500).json({error: err.message});
    if(!fila) {
      return res.status(404).json({mensaje: "Producto no encontrado"});
    }

    res.json({datos: fila});
  })
})

// Ruta para vender un producto
app.patch('/productos/:id/vender', (req, res) => {
  const { id } = req.params;
  const sqlBuscar = "SELECT stock FROM productos WHERE id = ?";

  db.get(sqlBuscar, [id], (err, producto) => {
    if(err) return res.status(500).json({error: err.message});

    if(!producto) {
      return res.status(404).json({mensaje: "Producto no encontrado"});
    }

    if(producto.stock <= 0) {
      return res.status(400).json({
        mensaje: "Venta fallida",
        error: "No hay stock disponible (quedan 0 unidades)"
      });
    }

    const sqlVender = "UPDATE productos SET stock = stock - 1 WHERE id = ?";
    db.run(sqlVender, [id], function(err) {
      if(err) return res.status(500).json({error: err.message});

      res.json({
        mensaje: "Venta realizada con exito",
        id_producto: id,
        stock_restante: producto.stock - 1,
      })
    })
  })
})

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

// ====== Encendemos el servidor =======
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
})