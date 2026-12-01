import express from 'express';
import jwt from 'jsonwebtoken';
import * as db from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'secreto-de-clase'; // Solo para la demo

const PRIORIDADES = ['baja', 'media', 'alta'];
const ESTADOS = ['abierta', 'en progreso', 'cerrada'];

app.use(express.json());
app.use(express.static('public'));

// ---------- Middlewares ----------

// Comprueba que viene un JWT válido en "Authorization: Bearer <token>"
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return res.status(401).json({ error: 'No autenticado' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
}

// Solo deja pasar a administradores (usar después de auth)
function soloAdmin(req, res, next) {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo para administradores' });
  }
  next();
}

// ---------- Rutas ----------

app.get('/', (req, res) => res.redirect('/login.html'));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const usuario = db.buscarUsuario(username, password);

  if (!usuario) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }

  const payload = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });

  res.json({ token, usuario: payload });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ id: req.user.id, nombre: req.user.nombre, rol: req.user.rol });
});

// Usuario normal: solo sus incidencias. Admin: todas.
app.get('/api/incidencias', auth, (req, res) => {
  const lista = req.user.rol === 'admin' ? db.listarTodas() : db.listarDeUsuario(req.user.id);
  res.json(lista);
});

app.post('/api/incidencias', auth, (req, res) => {
  const { titulo, descripcion, prioridad } = req.body || {};

  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ error: 'El título es obligatorio' });
  }
  if (!PRIORIDADES.includes(prioridad)) {
    return res.status(400).json({ error: 'Prioridad no válida' });
  }

  const nueva = db.crearIncidencia({
    titulo: titulo.trim(),
    descripcion: (descripcion || '').trim(),
    prioridad,
    usuarioId: req.user.id,
  });

  res.status(201).json(nueva);
});

// Cambiar estado: solo admin
app.patch('/api/incidencias/:id', auth, soloAdmin, (req, res) => {
  const { estado } = req.body || {};
  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ error: 'Estado no válido' });
  }

  const incidencia = db.cambiarEstado(Number(req.params.id), estado);
  if (!incidencia) return res.status(404).json({ error: 'Incidencia no encontrada' });

  res.json(incidencia);
});

// Deja los datos como al principio (útil para que cada test empiece limpio)
app.post('/api/reset', (req, res) => {
  db.resetear();
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});
