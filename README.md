# GymBro Tracker

Aplicación web frontend construida con **React + Vite** para el seguimiento de entrenamientos deportivos. Permite gestionar planes de rutina, consultar estadísticas en tiempo real, filtrar por categoría/estado/búsqueda, registrar nuevas rutinas con ejercicios dinámicos y consultar el detalle de ejercicios mediante APIs simuladas **REST** y **GraphQL** con **Mock Service Worker (MSW)**.

---

## Objetivo del proyecto

Ofrecer una interfaz interactiva y probada de extremo a extremo para administrar planes de entrenamiento físico (`Fuerza`, `Cardio`, `HIIT` y `Movilidad`), integrando:

* **Consumo híbrido REST + GraphQL** sin depender de un backend externo gracias a MSW (`src/mocks/`):
  * **REST (`/api/workouts`):** listar, filtrar, crear, marcar como completado/pendiente y eliminar entrenamientos.
  * **GraphQL (`/graphql`):** consultar los detalles completos de un entrenamiento (`GetWorkoutDetails`) y alternar el estado de cada ejercicio (`ToggleExerciseCompletion`).
* **Validación de calidad automática** mediante pruebas unitarias/integración con **Jest + React Testing Library (RTL)** y pruebas **End-to-End (E2E)** con **Cypress**.

---

## Estructura del proyecto

```text
gym-bro/
├── cypress/
│   ├── e2e/
│   │   └── workouts.cy.js          # 5 pruebas E2E de los flujos principales
│   └── support/
│       └── e2e.js                  # Archivo de soporte global para Cypress
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── mockServiceWorker.js        # Service Worker generado por MSW para el navegador
├── src/
│   ├── __mocks__/
│   │   └── fileMock.js             # Mock de archivos estáticos para Jest
│   ├── assets/                     # Recursos gráficos (hero.png, react.svg, vite.svg)
│   ├── components/
│   │   ├── WorkoutCard.jsx         # Tarjeta individual de entrenamiento y acciones
│   │   ├── WorkoutDetail.jsx       # Panel de detalle GraphQL y checklist de ejercicios
│   │   ├── WorkoutFilters.jsx      # Buscador por título, categorías y filtro de estado
│   │   ├── WorkoutForm.jsx         # Formulario con validaciones y constructor de ejercicios
│   │   ├── WorkoutList.jsx         # Grilla de rutinas y estado vacío
│   │   └── WorkoutStats.jsx        # Tarjetas de resumen (planes, completados, minutos, sesiones)
│   ├── mocks/
│   │   ├── browser.js              # Configuración de MSW en navegador
│   │   ├── data.js                 # Base de datos en memoria inicial y helpers de reinicio
│   │   ├── handlers.js             # Handlers REST y GraphQL de MSW
│   │   └── server.js               # Servidor MSW para pruebas en Node/Jest
│   ├── services/
│   │   ├── workoutApi.js           # Cliente HTTP para endpoints REST y GraphQL
│   │   └── workoutApi.test.js      # Pruebas unitarias del servicio API
│   ├── App.css
│   ├── App.jsx                     # Componente raíz y orquestación del estado
│   ├── App.test.jsx                # Pruebas de integración con RTL y MSW
│   ├── index.css
│   └── main.jsx                    # Punto de entrada e inicialización de MSW en navegador
├── babel.config.cjs                # Preset de Babel para transformar JSX/ESM en Jest
├── cypress.config.js               # Configuración de Cypress (baseUrl, viewport, timeouts)
├── eslint.config.js                # Reglas de ESLint para src/, Jest y Cypress
├── index.html
├── jest.config.cjs                 # Configuración de Jest, jsdom y umbrales de cobertura
├── jest.setup.js                   # Setup de jest-dom y ciclo de vida de MSW
├── package.json
└── vite.config.js
```

---

## Pruebas realizadas

### 1. Pruebas unitarias y de integración (Jest + React Testing Library + MSW)

* **`src/services/workoutApi.test.js` (4 pruebas unitarias):**
  * Manejo de errores REST (`400`, `404`) al crear, actualizar estado o eliminar entrenamientos inexistentes.
  * Manejo de errores GraphQL cuando el entrenamiento solicitado no existe.
  * Filtrado de entrenamientos mediante parámetros de consulta REST (`category`, `search`).
  * Fallback de mensaje genérico cuando la respuesta de error HTTP no incluye un mensaje personalizado.

* **`src/App.test.jsx` (6 pruebas de integración con RTL y `userEvent`):**
  * Carga inicial del listado desde la API REST simulada y visualización de estadísticas.
  * Consulta de detalles individuales vía GraphQL, marcado de ejercicios, cálculo de progreso porcentual y cierre del panel.
  * Filtrado combinado por categoría, estado (`Todos`, `Pendientes`, `Completados`), búsqueda por título y mensaje de estado vacío.
  * Registro de un nuevo plan validando errores (título vacío, duración inválida, ejercicio sin nombre), agregado/eliminación dinámica de filas de ejercicios y consulta posterior de sus detalles.
  * Marcado de un entrenamiento como completado y eliminación de una rutina verificando la limpieza del panel de detalle activo.
  * Manejo de fallos en API REST (`500`) y GraphQL con recuperación mediante botón de reintento (`server.use` / `server.resetHandlers`).

* **Cobertura observada (`npm run test:coverage`):**
  * **2 suites / 10 pruebas aprobadas**
  * **Statements:** `97.58%` | **Branches:** `80.81%` | **Functions:** `96.96%` | **Lines:** `97.32%`
  * Umbral mínimo configurado en `jest.config.cjs`: `70%` en statements, functions y lines.

### 2. Pruebas End-to-End (Cypress)

* **`cypress/e2e/workouts.cy.js` (5 pruebas E2E):**
  1. Listado de entrenamientos disponibles y verificación de estadísticas iniciales.
  2. Visualización de detalles vía GraphQL y marcado de un ejercicio completado.
  3. Filtrado por categoría (`Cardio`), búsqueda por título y verificación de estado vacío.
  4. Registro de un nuevo plan de entrenamiento desde el formulario y consulta de sus detalles.
  5. Completar un entrenamiento (actualizando estadísticas) y eliminar otro del listado.

---

## Comandos para ejecutar el proyecto y sus pruebas

### Instalación

```bash
npm install
```

### Desarrollo, linter y compilación

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite en `http://localhost:5173`. |
| `npm run build` | Genera la compilación de producción en la carpeta `dist/`. |
| `npm run preview` | Sirve localmente la compilación generada en `dist/`. |
| `npm run lint` | Ejecuta ESLint sobre todo el proyecto. |

### Pruebas unitarias y de integración (Jest + RTL)

| Comando | Descripción |
| :--- | :--- |
| `npm test` | Ejecuta todas las pruebas de Jest (con soporte ESM vía `--experimental-vm-modules`). |
| `npm run test:coverage` | Ejecuta las pruebas de Jest y genera el reporte de cobertura en consola y en `coverage/`. |

### Pruebas End-to-End (Cypress)

| Comando | Descripción |
| :--- | :--- |
| `npm run test:e2e` | Levanta el servidor de desarrollo en `http://localhost:5173`, espera a que responda y ejecuta `cypress run` automáticamente. |
| `npm run cypress:open` | Abre la interfaz gráfica de Cypress (requiere tener `npm run dev` corriendo en `http://localhost:5173`). |
| `npm run cypress:run` | Ejecuta las pruebas de Cypress en modo headless (requiere tener `npm run dev` corriendo en `http://localhost:5173`). |

> **Nota:** Si ejecutas `npm run test:e2e`, asegúrate de no tener otro proceso `npm run dev` abierto en el puerto `5173` para evitar conflictos de bloqueo de Vite (`vite:command-lock`).
