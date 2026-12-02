// Servidor exclusivo para las pruebas automatizadas

process.env.PORT = '3100';

// Base de datos independiente del entorno normal
process.env.DB_FILE = 'incidencias-test.db';

// Iniciar la aplicación
await import('./server.js');