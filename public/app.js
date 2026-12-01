// Funciones compartidas por todas las páginas

function getToken() {
  return localStorage.getItem('token');
}

function getUsuario() {
  const raw = localStorage.getItem('usuario');
  return raw ? JSON.parse(raw) : null;
}

function guardarSesion(token, usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/login.html';
}

// fetch con el token y JSON ya preparados
async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    logout();
    throw new Error('Sesión caducada');
  }
  if (!res.ok) throw new Error(data.error || 'Error inesperado');

  return data;
}

// Protege una página: si no hay sesión, al login.
// Si se pide rol admin y no lo es, a sus incidencias.
async function protegerPagina(rolRequerido) {
  if (!getToken()) {
    window.location.href = '/login.html';
    return null;
  }

  const usuario = await api('/api/me');

  if (rolRequerido === 'admin' && usuario.rol !== 'admin') {
    window.location.href = '/incidencias.html';
    return null;
  }

  pintarCabecera(usuario);
  return usuario;
}

function pintarCabecera(usuario) {
  document.getElementById('nombre-usuario').textContent = `${usuario.nombre} (${usuario.rol})`;
  document.getElementById('logout').addEventListener('click', logout);

  const enlaceAdmin = document.getElementById('enlace-admin');
  if (enlaceAdmin && usuario.rol === 'admin') enlaceAdmin.hidden = false;
}

function formatearFecha(iso) {
  return new Date(iso).toLocaleString('es-ES');
}

// Crea una celda <td> con texto (textContent evita inyectar HTML)
function celda(texto) {
  const td = document.createElement('td');
  td.textContent = texto;
  return td;
}
