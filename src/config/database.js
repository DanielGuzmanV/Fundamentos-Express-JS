const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Creacion o abrir la conexion al archivo 'biblioteca.db'
const dbPath = path.resolve(__dirname, '../../biblioteca.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if(err) {
    console.error('Error al abrir la base de datos:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite');
  }
})

// Creamos la tabla de ejemplo
db.serialize(() => {
  // 1. Tabla de libros
  db.run(`
    CREATE TABLE IF NOT EXISTS libros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      autor TEXT NOT NULL
    )
    `, (err) => {
      if(err) console.error("Error al crear la tabla:", err.message);
      else console.log("Tabla 'Libros' lista.");

  });

  // 2. tabla de productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL,
      activo INTEGER DEFAULT 1
    )
    `, (err) => {
      if(err) console.error("Error al crear la tabla de productos:", err.message);
      else console.log("Tabla 'Productos' lista");
    });
});

module.exports = db;