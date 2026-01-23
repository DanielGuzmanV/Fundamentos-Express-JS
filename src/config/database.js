const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Creacion o abrir la conexion al archivo 'biblioteca.db'
const dbPath = path.resolve(__dirname, '../../biblioteca.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if(err) {
    console.error('Error al abrir la base de datos:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite');
    db.run("PRAGMA foreign_keys = ON;", (err) => {
      if (err) console.error("Error al activar Foreign Keys:", err.message);
      else console.log("Restricciones de Foreign Keys activadas.");
    });
  }
})

// Creamos la tabla de ejemplo
db.serialize(() => {
  // 1. Tabla de categorias
  db.run(
    `
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL UNIQUE
    )
    `,
    (err) => {
      if (err)
        console.error("Error al crear la tabla categorias:", err.message);
      else console.log("Tabla 'Categoria' lista");
    },
  );
  
  // 2. tabla de productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL,
      activo INTEGER DEFAULT 1,
      categoria_id INTEGER,
      FOREIGN KEY (categoria_id) REFERENCES categorias (id)
    )
    `, (err) => {
      if(err) console.error("Error al crear la tabla de productos:", err.message);
      else console.log("Tabla 'Productos' lista");
  });

  // 3. tabla de ventas
  db.run(`
    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER DEFAULT 1,
      precio_unidad REAL NOT NULL,
      total REAL NOT NULL,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (producto_id) REFERENCES productos (id)
    )
    `, (err) => {
      if(err) console.error("Error al crear la tabla de ventas:", err.message);
      else console.log("Tabla 'Ventas' lista");
  });

  // 4. Tabla de usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      rol TEXT DEFAULT 'vendedor',
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    `, (err) => {
      if(err) console.log("Error al crear la tabla usuarios:", err.message);
      else console.log("Tabla 'Usuarios' lista")
  });

});

module.exports = db;