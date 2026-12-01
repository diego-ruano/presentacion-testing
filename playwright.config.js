import { defineConfig, devices } from '@playwright/test';

export default defineConfig({

  // Directorio de pruebas
  testDir: './tests',

  // Ejecutar pruebas en paralelo
  fullyParallel: true,

  // Informes HTML
  reporter: 'html',

  // Configuración general
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },

  // Navegadores
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Iniciar automáticamente nuestra aplicación de pruebas
  webServer: {
    command: 'node test-server.js',
    url: 'http://127.0.0.1:3100/login.html',
    reuseExistingServer: false,
    timeout: 15000,
  },

});