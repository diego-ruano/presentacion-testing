import { test, expect } from '@playwright/test';


// CP-01: Comprobar que no podemos consultar
// incidencias sin iniciar sesión

test('CP-01: Rechazar acceso sin autenticación', async ({ request }) => {

  const respuesta = await request.get('/api/incidencias');

  expect(respuesta.status()).toBe(401);

});


// CP-02: Comprobar que se rechaza una contraseña incorrecta

test('CP-02: Rechazar credenciales incorrectas', async ({ request }) => {

  const respuesta = await request.post('/api/login', {
    data: {
      username: 'usuario',
      password: 'contraseña_incorrecta'
    }
  });

  expect(respuesta.status()).toBe(401);

});


// CP-03: Comprobar que podemos iniciar sesión correctamente

test('CP-03: Inicio de sesión correcto', async ({ request }) => {

  const respuesta = await request.post('/api/login', {
    data: {
      username: 'usuario',
      password: 'usuario123'
    }
  });

  expect(respuesta.status()).toBe(200);

  const datos = await respuesta.json();

  expect(datos.token).toBeTruthy();

  expect(datos.usuario.rol).toBe('user');

});


// CP-04: Comprobar que un usuario normal
// no puede modificar el estado de una incidencia

test('CP-04: Rechazar operación administrativa', async ({ request }) => {

  // Iniciar sesión como usuario normal
  const login = await request.post('/api/login', {
    data: {
      username: 'usuario',
      password: 'usuario123'
    }
  });

  expect(login.status()).toBe(200);

  const datos = await login.json();

  // Intentar modificar una incidencia sin permisos
  const respuesta = await request.patch('/api/incidencias/1', {
    headers: {
      Authorization: `Bearer ${datos.token}`
    },
    data: {
      estado: 'cerrada'
    }
  });

  // Debe rechazarse porque el usuario no es administrador
  expect(respuesta.status()).toBe(403);

});