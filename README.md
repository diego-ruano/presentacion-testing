# Gestor de incidencias - Testing con Playwright

## 1. Descripción del proyecto

Este proyecto se ha desarrollado para la asignatura de Puesta en Producción Segura del Curso de Especialización en Ciberseguridad del IES Azarquiel.

El objetivo es investigar el framework Playwright y realizar un laboratorio práctico que permita comprender cómo se diseñan, ejecutan y analizan las pruebas automatizadas de software.

Para ello, se ha desarrollado una aplicación web sencilla de gestión de incidencias informáticas. Sobre esta aplicación se han implementado diferentes pruebas que comprueban su funcionamiento, la validación de datos y determinados controles de autenticación y autorización.

El trabajo se ha realizado conjuntamente por Diego y su compañero de proyecto.

## 2. Tecnologías utilizadas

La aplicación utiliza las siguientes tecnologías:

- JavaScript: lenguaje de programación principal.
- Node.js: entorno de ejecución del servidor.
- Express: framework utilizado para desarrollar el servidor web y la API.
- SQLite: base de datos para almacenar usuarios e incidencias.
- HTML y CSS: estructura y presentación de la interfaz web.
- JWT: mecanismo de autenticación utilizado por la API.
- Playwright Test: framework utilizado para automatizar las pruebas.
- Git y GitHub: control de versiones y colaboración.

## 3. Funcionalidades de la aplicación

La aplicación permite iniciar sesión con diferentes usuarios, registrar incidencias informáticas, consultar los registros y realizar determinadas operaciones según el rol asignado.

Se han establecido dos tipos de usuario:

**Usuario normal:** puede iniciar sesión, registrar incidencias y consultar las incidencias que le corresponden.

**Administrador:** dispone de funciones adicionales para gestionar las incidencias y modificar su estado.

La aplicación cuenta con una API que permite realizar estas operaciones mediante peticiones HTTP.

## 4. Requisitos del laboratorio

Para ejecutar el proyecto se necesita:

- Node.js, preferiblemente versión 24 o superior.
- npm.
- Acceso a Internet durante la instalación de dependencias y navegadores.
- Un editor como Visual Studio Code, recomendado para consultar y modificar el código.

La base de datos SQLite se utiliza mediante el módulo incorporado en Node.js, por lo que no es necesario instalar un servidor de bases de datos independiente.

## 5. Instalación

### 5.1. Descargar el proyecto

Clonar el repositorio utilizando Git:

```powershell
git clone https://github.com/diego-ruano/presentacion-testing.git
```

Acceder a la carpeta:

```powershell
cd presentacion-testing
```

Si las pruebas todavía no están integradas en `main`, se debe utilizar la rama `pruebas-playwright`:

```powershell
git switch pruebas-playwright
```

### 5.2. Instalar las dependencias

Desde la carpeta del proyecto, ejecutar:

```powershell
npm.cmd ci
```

Este comando instala las dependencias registradas en `package-lock.json`.

### 5.3. Instalar el navegador de pruebas

Ejecutar:

```powershell
npx.cmd playwright install chromium
```

Playwright preparará el navegador Chromium necesario para ejecutar las pruebas de interfaz.

## 6. Ejecutar la aplicación manualmente

Para iniciar la aplicación:

```powershell
npm.cmd start
```

El servidor utilizará por defecto el puerto 3000.

Abrir en el navegador:

http://localhost:3000

La aplicación dispone de usuarios de demostración que aparecen indicados en el formulario de inicio de sesión.

Para detener el servidor, utilizar `Ctrl + C` en PowerShell.

## 7. Entorno independiente de testing

Se ha configurado un entorno específico para ejecutar las pruebas automatizadas.

Este entorno utiliza:

| Elemento | Aplicación normal | Entorno de pruebas |
|---|---|---|
| Puerto | 3000 | 3100 |
| Base de datos | incidencias.db | incidencias-test.db |
| Finalidad | Uso manual | Testing automatizado |

El archivo `test-server.js` establece las variables de entorno necesarias para iniciar la aplicación con la configuración de pruebas.

Playwright utiliza la opción `webServer` de su archivo de configuración para iniciar automáticamente este servidor antes de ejecutar los tests.

Por tanto, no es necesario iniciar manualmente el servidor de pruebas.

## 8. Pruebas automatizadas implementadas

Se han desarrollado once casos de prueba, distribuidos en tres archivos.

### 8.1. Pruebas de API

Archivo: `tests/api.spec.js`

| ID | Caso de prueba |
|---|---|
| CP-01 | Rechazar acceso sin autenticación |
| CP-02 | Rechazar credenciales incorrectas |
| CP-03 | Inicio de sesión correcto |
| CP-04 | Rechazar una operación administrativa realizada por un usuario normal |

Estas pruebas comprueban directamente las respuestas HTTP de la API.

### 8.2. Pruebas funcionales E2E

Archivo: `tests/e2e.spec.js`

| ID | Caso de prueba |
|---|---|
| CP-05 | Inicio de sesión desde el navegador |
| CP-06 | Rechazo de contraseña incorrecta |
| CP-07 | Registro de una incidencia |
| CP-08 | Cierre de sesión |

Estas pruebas utilizan un navegador para interactuar con la aplicación como lo haría un usuario.

### 8.3. Pruebas de validación

Archivo: `tests/validacion.spec.js`

| ID | Caso de prueba |
|---|---|
| CP-09 | Rechazar una incidencia sin título |
| CP-10 | Rechazar una prioridad incorrecta |
| CP-11 | Rechazar un token de autenticación inválido |

Estas pruebas comprueban que el servidor rechaza determinados datos y solicitudes que no cumplen los requisitos establecidos.

## 9. Ejecutar las pruebas

Para ejecutar toda la batería:

```powershell
npx.cmd playwright test --project=chromium --workers=2
```

Para ejecutar únicamente las pruebas de API:

```powershell
npx.cmd playwright test tests/api.spec.js --project=chromium
```

Para ejecutar las pruebas E2E mostrando el navegador:

```powershell
npx.cmd playwright test tests/e2e.spec.js --project=chromium --headed
```

Para ejecutar una prueba específica mediante su identificador:

```powershell
npx.cmd playwright test --grep "CP-09" --project=chromium
```

## 10. Resultados obtenidos

En la ejecución conjunta realizada el 2 de diciembre de 2026, se obtuvieron los siguientes resultados:

| Categoría | Pruebas superadas |
|---|---|
| API | 4/4 |
| E2E | 4/4 |
| Validación | 3/3 |
| Total | 11/11 |

Tiempo registrado: **5,8 segundos**, utilizando dos workers.

Estos resultados corresponden a la ejecución realizada en el laboratorio y no garantizan la ausencia de otros defectos no cubiertos por las pruebas.

## 11. Informes y diagnóstico de fallos

Playwright permite generar informes HTML con los resultados de las pruebas.

Para abrir el último informe:

```powershell
npx.cmd playwright show-report
```

También se ha configurado la conservación de trazas cuando una prueba falla:

```javascript
trace: 'retain-on-failure'
```

Estas trazas pueden consultarse con Trace Viewer para investigar las acciones realizadas y los errores registrados.

Los informes temporales se guardan en `playwright-report`, mientras que los resultados de ejecución se almacenan en `test-results`.

## 12. Demostración de regresión

Durante el laboratorio se ha realizado una demostración controlada de detección de un defecto.

Se modificó temporalmente la validación del título de las incidencias para permitir la creación de registros con el título vacío.

La prueba CP-09 detectó que el servidor devolvía HTTP 201 cuando el resultado esperado era HTTP 400.

Después se restauró la validación original y se repitieron las pruebas.

Resultados:

| Etapa | Resultado |
|---|---|
| Funcionamiento original | Prueba superada |
| Defecto introducido | Prueba fallida |
| Código restaurado | Prueba superada |
| Batería completa posterior | 11/11 pruebas superadas |

Esta demostración permite observar cómo una prueba automatizada puede detectar una regresión provocada por un cambio en el código.

El defecto se introdujo únicamente en una rama temporal de experimentación y no forma parte del código definitivo.

## 13. Consideraciones de seguridad

La aplicación se ha diseñado para un laboratorio académico.

Utiliza credenciales de demostración y una configuración de autenticación simplificada. También dispone de funciones de reinicio de datos destinadas al entorno de pruebas.

Por este motivo, no debe exponerse directamente a Internet ni utilizarse como aplicación de producción sin revisar y reforzar previamente sus mecanismos de seguridad.

Entre las mejoras necesarias se encuentran la gestión segura de contraseñas y secretos, la protección de las operaciones administrativas y la revisión de los controles de acceso.

## 14. Organización del proyecto

```text
presentacion-testing/
|
|-- public/
|-- tests/
|   |-- api.spec.js
|   |-- e2e.spec.js
|   |-- validacion.spec.js
|
|-- db.js
|-- server.js
|-- test-server.js
|-- playwright.config.js
|-- package.json
|-- package-lock.json
|-- .gitignore
|-- README.md
```

El proyecto se mantiene en GitHub para facilitar el control de versiones, el intercambio de modificaciones y la colaboración entre los integrantes.

## 15. Referencias y recursos

Para ampliar la información sobre el funcionamiento del framework se ha utilizado la documentación oficial de Playwright, especialmente los apartados relacionados con Playwright Test, configuración, pruebas de API, pruebas E2E, informes y Trace Viewer.

La documentación detallada del trabajo académico recogerá las fuentes consultadas, el apoyo utilizado durante el desarrollo y las referencias bibliográficas correspondientes.