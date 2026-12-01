import { test, expect } from '@playwright/test';


// CP-05: Inicio de sesión correcto desde el navegador

test('CP-05: Inicio de sesión E2E', async ({ page }) => {

  // Abrir el formulario de acceso
  await page.goto('/login.html');

  // Introducir credenciales válidas
  await page.getByLabel('Usuario').fill('usuario');
  await page.getByLabel('Contraseña').fill('usuario123');

  // Iniciar sesión
  await page.getByRole('button', { name: 'Entrar' }).click();

  // Comprobar que accedemos al panel
  await expect(page).toHaveURL(/incidencias\.html$/);

  // Comprobar que aparece el usuario autenticado
  await expect(page.getByTestId('nombre-usuario'))
    .toContainText('Ana Usuario');

});


// CP-06: Contraseña incorrecta desde el navegador

test('CP-06: Rechazo de contraseña incorrecta E2E', async ({ page }) => {

  await page.goto('/login.html');

  await page.getByLabel('Usuario').fill('usuario');
  await page.getByLabel('Contraseña').fill('incorrecta123');

  await page.getByRole('button', { name: 'Entrar' }).click();

  // Verificar que aparece un error
  await expect(page.getByRole('alert'))
    .toContainText('Usuario o contraseña incorrectos');

  // Comprobar que seguimos en la página de acceso
  await expect(page).toHaveURL(/login\.html$/);

});


// CP-07: Registrar una incidencia desde el navegador

test('CP-07: Registrar incidencia E2E', async ({ page }) => {

  await page.goto('/login.html');

  // Autenticación
  await page.getByLabel('Usuario').fill('usuario');
  await page.getByLabel('Contraseña').fill('usuario123');

  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/incidencias\.html$/);

  // Título único para evitar confusiones con otras pruebas
  const titulo = `Incidencia Playwright ${Date.now()}`;

  // Rellenar el formulario
  await page.getByLabel('Título').fill(titulo);

  await page.getByLabel('Descripción')
    .fill('Incidencia creada automáticamente durante las pruebas.');

  await page.getByLabel('Prioridad').selectOption('alta');

  // Registrar
  await page.getByRole('button', { name: 'Registrar incidencia' })
    .click();

  // Comprobar el mensaje de éxito
  await expect(page.getByRole('status'))
    .toContainText('Incidencia registrada correctamente');

  // Comprobar que aparece en la tabla
  await expect(page.getByTestId('tabla-incidencias'))
    .toContainText(titulo);

});


// CP-08: Cerrar sesión

test('CP-08: Cerrar sesión E2E', async ({ page }) => {

  await page.goto('/login.html');

  await page.getByLabel('Usuario').fill('usuario');
  await page.getByLabel('Contraseña').fill('usuario123');

  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/incidencias\.html$/);

  // Cerrar la sesión
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();

  // Comprobar que regresamos al login
  await expect(page).toHaveURL(/login\.html$/);

});