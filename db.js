import { DatabaseSync } from 'node:sqlite';

// SQLite viene integrado en Node (22.5+), no hace falta instalar nada.
// Se puede cambiar el fichero con la variable DB_FILE (útil para usar otra BD en los tests).
const DB_FILE = process.env.DB_FILE || 'incidencias.db';

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON');

// ---------- Tablas ----------

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    username  TEXT NOT NULL UNIQUE,
    password  TEXT NOT NULL,
    nombre    TEXT NOT NULL,
    rol       TEXT NOT NULL CHECK (rol IN ('user', 'admin'))
  );

  CREATE TABLE IF NOT EXISTS incidencias (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo      TEXT NOT NULL,
    descripcion TEXT NOT NULL DEFAULT '',
    prioridad   TEXT NOT NULL CHECK (prioridad IN ('baja', 'media', 'alta')),
    estado      TEXT NOT NULL DEFAULT 'abierta' CHECK (estado IN ('abierta', 'en progreso', 'cerrada')),
    usuario_id  INTEGER NOT NULL REFERENCES usuarios(id),
    fecha       TEXT NOT NULL
  );
`);

// ---------- Datos iniciales ----------

const USUARIOS_INICIALES = [
  { username: 'usuario', password: 'usuario123', nombre: 'Ana Usuario', rol: 'user' },
  { username: 'otro', password: 'otro123', nombre: 'Luis Otro', rol: 'user' },
  { username: 'admin', password: 'admin123', nombre: 'Marta Admin', rol: 'admin' },
];

const INCIDENCIAS_INICIALES = [
  {
    titulo: 'No funciona la impresora',
    descripcion: 'La impresora de la planta 2 no imprime.',
    prioridad: 'media',
    estado: 'abierta',
    username: 'usuario',
  },
  {
    titulo: 'Sin acceso a internet',
    descripcion: 'El aula 3 no tiene conexión desde esta mañana.',
    prioridad: 'alta',
    estado: 'en progreso',
    username: 'otro',
  },
];

function crearUsuarios() {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO usuarios (username, password, nombre, rol) VALUES (?, ?, ?, ?)',
  );
  for (const u of USUARIOS_INICIALES) insert.run(u.username, u.password, u.nombre, u.rol);
}

function crearIncidenciasIniciales() {
  const insert = db.prepare(`
    INSERT INTO incidencias (titulo, descripcion, prioridad, estado, usuario_id, fecha)
    VALUES (?, ?, ?, ?, (SELECT id FROM usuarios WHERE username = ?), ?)
  `);
  for (const i of INCIDENCIAS_INICIALES) {
    insert.run(i.titulo, i.descripcion, i.prioridad, i.estado, i.username, new Date().toISOString());
  }
}

crearUsuarios();

// Solo se meten las incidencias de ejemplo si la tabla está vacía
// (así lo que se registre se mantiene aunque se reinicie el servidor)
const { total } = db.prepare('SELECT COUNT(*) AS total FROM incidencias').get();
if (total === 0) crearIncidenciasIniciales();

// ---------- Consultas ----------

// Devuelve las columnas con los nombres que espera el frontend
const SELECT_INCIDENCIAS = `
  SELECT i.id, i.titulo, i.descripcion, i.prioridad, i.estado,
         i.usuario_id AS usuarioId, u.nombre AS autor, i.fecha
  FROM incidencias i
  JOIN usuarios u ON u.id = i.usuario_id
`;

export function buscarUsuario(username, password) {
  return db
    .prepare('SELECT id, nombre, rol FROM usuarios WHERE username = ? AND password = ?')
    .get(username, password);
}

export function listarTodas() {
  return db.prepare(`${SELECT_INCIDENCIAS} ORDER BY i.id`).all();
}

export function listarDeUsuario(usuarioId) {
  return db.prepare(`${SELECT_INCIDENCIAS} WHERE i.usuario_id = ? ORDER BY i.id`).all(usuarioId);
}

export function obtenerIncidencia(id) {
  return db.prepare(`${SELECT_INCIDENCIAS} WHERE i.id = ?`).get(id);
}

export function crearIncidencia({ titulo, descripcion, prioridad, usuarioId }) {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO incidencias (titulo, descripcion, prioridad, usuario_id, fecha)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(titulo, descripcion, prioridad, usuarioId, new Date().toISOString());

  return obtenerIncidencia(lastInsertRowid);
}

export function cambiarEstado(id, estado) {
  const { changes } = db.prepare('UPDATE incidencias SET estado = ? WHERE id = ?').run(estado, id);
  return changes > 0 ? obtenerIncidencia(id) : null;
}

// Borra todas las incidencias y vuelve a dejar las de ejemplo (los ids empiezan otra vez en 1)
export function resetear() {
  db.exec(`
    DELETE FROM incidencias;
    DELETE FROM sqlite_sequence WHERE name = 'incidencias';
  `);
  crearIncidenciasIniciales();
}
