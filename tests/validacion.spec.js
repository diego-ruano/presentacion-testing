import { test, expect } from '@playwright/test';

// Función auxiliar para iniciar sesión
async function obtenerToken(request) {

  const respuesta = await request.post('/api/login', {
    data: {
      username: 'usuario',
      password: 'usuario123'
    }
  });

  expect(respuesta.status()).toBe(200);

  const datos = await respuesta.json();

  return datos.token;
}


// CP-09: Rechazar una incidencia sin título

test('CP-09: Rechazar incidencia sin título', async ({ request }) => {

  const token = await obtenerToken(request);

  const respuesta = await request.post('/api/incidencias', {
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      titulo: '',
      descripcion: 'Incidencia sin título',
      prioridad: 'media'
    }
  });

  expect(respuesta.status()).toBe(400);

  const datos = await respuesta.json();

  expect(datos.error).toBe('El título es obligatorio');

});


// CP-10: Rechazar una prioridad incorrecta

test('CP-10: Rechazar prioridad no válida', async ({ request }) => {

  const token = await obtenerToken(request);

  const respuesta = await request.post('/api/incidencias', {
    headers: {
      Authorization: `Bearer ${token}`
    },
    data: {
      titulo: 'Problema con el servidor',
      descripcion: 'Incidencia de prueba',
      prioridad: 'urgencia_extrema'
    }
  });

  expect(respuesta.status()).toBe(400);

  const datos = await respuesta.json();

  expect(datos.error).toBe('Prioridad no válida');

});


// CP-11: Rechazar un token de autenticación inválido

test('CP-11: Rechazar token incorrecto', async ({ request }) => {

  const respuesta = await request.get('/api/incidencias', {
    headers: {
      Authorization: 'Bearer token_invalido'
    }
  });

  expect(respuesta.status()).toBe(401);

  const datos = await respuesta.json();

  expect(datos.error).toBe('Token inválido');

});