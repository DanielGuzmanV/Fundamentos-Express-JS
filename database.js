const sqlite3 = require('sqlite3').verbose();

// Creacion o abrir la conexion al archivo 'biblioteca.db'
const db = new sqlite3.Database('./biblioteca.db', (err) => {
  if(err) {
    console.error('Error al abrir la base de datos:', err.message);
  } else {
    console.log('Conectado a la base de datos SQLite');
  }
})

// Creamos la tabla de ejemplo
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS libros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      autor TEXT NOT NULL
    )
    `, (err) => {
      if(err) {
        console.error("Error al crear la tabla:", err.message);
      } else {
        console.log("Tabla 'Libros' lista.");
      }
    });
});

module.exports = db;