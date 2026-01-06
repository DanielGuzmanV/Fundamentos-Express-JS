## Instalacion de nodemon
1. En la terminal pondremos lo siguiente:
```bash
npm install --save-dev nodemon
```

2. Luego configuramos el **package.json** donde pondremos lo siguiente:
```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js"
  },
}
```

## Forma de iniciar
- Abrimos la terminal y pondremos:
```bash
npm run dev
```

- Y simplemente presionamos **CTRL + S** para ver los cambios instantanemente