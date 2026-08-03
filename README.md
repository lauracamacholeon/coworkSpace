# CoworkSpace — Plataforma de reservas (Frontend)

Prueba técnica de seniority Angular. Aplicación 100% frontend (sin backend real) que permite
gestionar espacios de coworking y sus reservas, aplicando las reglas de negocio RN-01 a RN-05
del enunciado.

## 1. Cómo ejecutar el proyecto

Requisitos: Node.js ≥ 20 y npm.

```bash
npm install
npm start        # http://localhost:4200
```

Otros comandos útiles:

```bash
npm run build     # build de producción en dist/coworkspace
npm test          # tests unitarios (Vitest, vía el builder de Angular)
```

No se requiere ninguna variable de entorno de sistema (`.env`, secretos, etc.) ni backend: los
datos viven en repositorios en memoria que simulan latencia de red (ver sección 4). Lo que sí
existe es configuración *de aplicación* por entorno (dev/prod), documentada abajo.

### Configuración de entornos (`src/environments/`)

El proyecto usa el mecanismo estándar de Angular (`fileReplacements`), **no** archivos `.env` ni
`process.env`. Hay dos archivos, ambos versionados en el repo:

| Archivo | Se usa en | Seleccionado por |
|---|---|---|
| `src/environments/environment.ts` | `ng build` (configuración `production`, es la que aplica por defecto) | `angular.json` → `architect.build.defaultConfiguration: "production"` |
| `src/environments/environment.development.ts` | `ng serve` (configuración `development`, por defecto) y `ng build --configuration development` | `angular.json` → `architect.build.configurations.development.fileReplacements`, que sustituye `environment.ts` por `environment.development.ts` en tiempo de build |

⚠️ Los `defaultConfiguration` de `build` y `serve` **no coinciden a propósito**: `ng build` sin
flags produce el bundle de **producción** (óptimo para desplegar), mientras que `ng serve` sin
flags levanta **desarrollo** (source maps, sin optimizar, con DevTools). Para forzar la otra
configuración en cualquiera de los dos comandos: `--configuration development` o
`--configuration production`.

En el código, **nunca** se importa uno de estos dos archivos directamente por su nombre; siempre
se importa el alias de TypeScript `@env/environment` (definido en `tsconfig.json` →
`compilerOptions.paths`), y es Angular quien intercambia el archivo físico según la configuración
de build:

```ts
import { environment } from '@env/environment';
```

Valores actuales de cada entorno:

| Clave | `environment.ts` (production) | `environment.development.ts` (development) | Para qué se usa |
|---|---|---|---|
| `production` | `true` | `false` | Flag estándar de Angular, informativo |
| `appName` | `'CoworkSpace'` | `'CoworkSpace'` | Nombre mostrado en el shell/toolbar |
| `appVersion` | `'1.0.0'` | `'1.0.0-dev'` | Mostrado en el footer (`ShellComponent`) |
| `apiBaseUrl` | `'/api'` | `'/api'` | Reservado para un backend real; no se usa hoy (solo repositorios mock) |
| `simulatedLatencyMs` | `300` | `300` | Delay artificial (`delay(ms)`) en los repositorios in-memory |
| `cacheTtlMs` | `60_000` | `60_000` | TTL del `ReadThroughCache` de los repositorios |
| `toastDurationMs` | `4000` | `4000` | Auto-dismiss de las notificaciones/snackbars |
| `defaultReportRangeDays` | `30` | `30` | Ventana por defecto del reporte de ocupación (RF-05) |
| `defaultCalendarRangeDays` | `6` | `6` | Rango por defecto de la vista de calendario (RF-03) |
| `enableStoreDevtools` | `false` | `true` | Habilita la conexión de Redux/NgRx DevTools en el navegador |

Cómo ejecutar cada configuración explícitamente:

```bash
ng serve --configuration development   # equivalente a `npm start` (ya es el default de serve)
ng serve --configuration production    # sirve localmente con environment.ts (producción)
ng build --configuration development   # build sin optimizar, con source maps, a dist/coworkspace
ng build --configuration production    # equivalente a `npm run build` (ya es el default de build)
```

Para añadir un entorno nuevo (por ejemplo `staging`):
1. Crear `src/environments/environment.staging.ts` con el mismo `type Environment` que exporta
   `environment.ts`.
2. Agregar una entrada `staging` en `angular.json` → `architect.build.configurations` con su
   propio `fileReplacements` apuntando a ese archivo.
3. Ejecutar con `ng build --configuration staging` (o `ng serve --configuration staging`).

## 2. Stack técnico

| Área | Elección |
|---|---|
| Framework | Angular 21 (standalone components, `signals`, control flow `@if`/`@for`/`@defer`, **zoneless change detection**) |
| Manejo de estado | NgRx 21 (`@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/operators`, `@ngrx/store-devtools`) |
| UI / Design system | Angular Material 21 (tema M3 propio claro/oscuro, generado desde la paleta de marca real) + Angular CDK (`MatDialog`, `MatSnackBar`, `MatDatepicker`, `MatSidenav`) |
| Íconos | `@fortawesome/angular-fontawesome` (SVG inline, sin fuente externa) |
| Inyección de dependencias | API funcional de Angular (`inject()`) en todos los servicios, efectos, guards y componentes — sin constructores DI |
| Estilos | SCSS (tokens de diseño puenteados a variables `--mat-sys-*` de Material) + Tailwind CSS 4 (utilidades puntuales) |
| Animaciones | `lottie-web` (animaciones propias, cargadas de forma diferida) + animaciones nativas de Angular Material |
| Formularios | Reactive Forms + validador cruzado propio (`timeOrderValidator`) |
| Rutas | `provideRouter` con `withComponentInputBinding`, `withPreloading(PreloadAllModules)`, guard funcional (`spaceExistsGuard`), `RouteReuseStrategy` propio |
| Caching | `ReadThroughCache` (TTL configurable) en los repositorios + `RouteReuseStrategy` a nivel de ruta |
| Imports | Alias `@core/*`, `@shared/*`, `@features/*`, `@layout/*`, `@env/*` (sin cadenas `../../../`) |
| Configuración | `src/environments/environment.ts` + `environment.development.ts` (sin valores hardcodeados) |
| Tests | Vitest (unit tests de dominio, reducers, guards, cache y componentes) |
| Lenguaje | TypeScript en modo `strict` |

## 3. Arquitectura: Feature-Shared-Core + DDD

```
src/app/
├── core/                         → Reglas de negocio y contratos, sin conocer la UI
│   ├── domain/
│   │   ├── entities/             → Space, Reservation (tipos puros)
│   │   ├── enums/                → SpaceType, ReservationStatus, etc. (+ labels en español)
│   │   ├── value-objects/        → TimeRange, ValidationResult (inmutables, sin dependencias)
│   │   ├── policies/             → RN-01 a RN-05, una clase por regla, testeable en aislamiento
│   │   └── services/             → ReservationValidatorService, OccupancyReportService
│   │                                (orquestan políticas; @Injectable solo para poder
│   │                                 inyectarlos con inject(), sin acoplarse a Angular)
│   ├── infrastructure/
│   │   ├── repositories/         → Puertos abstractos (SpaceRepository, ReservationRepository)
│   │   │                            + adaptadores in-memory (InMemory*Repository)
│   │   ├── security/             → sanitizePlainText (defensa en profundidad ante XSS)
│   │   └── interceptors/         → securityHeadersInterceptor (functional HttpInterceptorFn)
│   └── mock-data/                → Datos de ejemplo del enunciado
│
├── shared/                       → Reutilizable, sin conocer ninguna feature concreta
│   ├── ui/                       → Button, Badge, Modal, Spinner, EmptyState, Toast
│   ├── pipes/                    → Pipes de etiquetas (enum → texto en español)
│   ├── utils/                    → Utilidades de fecha
│   └── validators/                → Validadores de Reactive Forms
│
├── features/
│   ├── spaces/                   → RF-01
│   │   ├── data-access/          → NgRx: actions, reducer (createFeature), effects
│   │   ├── feature/               → SpaceListPage (smart)
│   │   └── ui/                   → SpaceCardComponent (dumb)
│   ├── reservations/              → RF-02, RF-03, RF-04
│   │   ├── data-access/          → NgRx: actions, reducer, effects (valida contra el dominio
│   │   │                            antes de "persistir")
│   │   ├── feature/               → ReservationListPage, CalendarPage (smart)
│   │   └── ui/                   → ReservationFormComponent, CalendarGridComponent (dumb)
│   └── reports/                   → RF-05
│       └── feature/               → ReportPage (usa OccupancyReportService + signals derivados
│                                     del store; ver justificación en el código)
└── layout/                        → ShellComponent (navegación + contenedor de toasts)
```

**¿Por qué esta arquitectura?**

- **Separación por capas (core → shared → features)**: `core` no importa nada de `features`;
  las reglas de negocio (políticas RN-01…RN-05) son clases TypeScript puras, sin decoradores de
  Angular en su lógica, así que se testean sin `TestBed` y sin levantar el framework.
- **DDD táctico aplicado a un frontend**: entidades inmutables, value objects (`TimeRange`)
  que encapsulan invariantes (horas válidas, solapamiento, duración), políticas de negocio como
  Value Objects/Servicios de dominio, y un patrón de puerto/adaptador (`SpaceRepository` /
  `InMemorySpaceRepository`) para que sustituir los datos mock por una API real en el futuro
  sea cambiar dos líneas en `app.config.ts`, no tocar ningún componente ni store.
- **NgRx con `createFeature`/`createActionGroup`**: reduce boilerplate manteniendo tipado
  fuerte; los efectos usan `concatLatestFrom` (`@ngrx/operators`) para leer el estado actual del
  store (espacios + reservas) antes de decidir si una reserva es válida, delegando la decisión
  al `ReservationValidatorService` del dominio (el store nunca reimplementa las reglas).
- **No todo es NgRx a propósito**: los toasts (`ToastService`) y el reporte de ocupación
  (`ReportPage`) se modelan con `signal`/`computed` en vez de slices adicionales de NgRx, porque
  son datos transitorios o puramente derivados sin ciclo de vida propio — añadir
  acciones/reducer/efectos ahí sería complejidad sin beneficio. Esta decisión está documentada
  también como comentario en el código.

## 4. Simulación de backend

No hay servidor. `InMemorySpaceRepository` e `InMemoryReservationRepository` implementan los
puertos `SpaceRepository`/`ReservationRepository` guardando los datos en un array en memoria y
devolviendo `Observable`s con un `delay(300ms)` para que los estados de carga (`loading`,
`submitting`) sean reales y testeables. Los datos iniciales replican exactamente los espacios y
reservas de ejemplo del enunciado.

## 5. Reglas de negocio — dónde viven y cómo se testean

| Regla | Clase | Test |
|---|---|---|
| RN-01 Prevención de overbooking | `OverbookingPolicy` | `overbooking.policy.spec.ts` |
| RN-02 Horario laboral 08:00–20:00 | `BusinessHoursPolicy` | `business-hours.policy.spec.ts` |
| RN-03 Duración 1h–6h | `DurationPolicy` | `duration.policy.spec.ts` |
| RN-04 Cancelación con penalización (<24h) | `CancellationPolicy` | `cancellation.policy.spec.ts` |
| RN-05 Capacidad máxima del espacio | `CapacityPolicy` | `capacity.policy.spec.ts` |

Todas se componen en `ReservationValidatorService.validate()`, que se invoca desde el efecto
`createReservation$` **antes** de llamar al repositorio; si alguna regla falla, se despacha
`createReservationValidationFailure` con la lista de errores y no se crea nada.

## 6. Requerimientos funcionales — dónde se implementan

- **RF-01** Listado de espacios → `SpaceListPage` + `SpaceCardComponent`.
- **RF-02** Creación de reserva → `ReservationFormComponent` (Reactive Forms + validación
  cruzada de horas), disparado desde `SpaceListPage` (con espacio preseleccionado) o desde
  `ReservationListPage` (eligiendo cualquier espacio).
- **RF-03** Calendario de ocupación por espacio y rango de fechas → `CalendarPage` +
  `CalendarGridComponent`; clic en un horario ocupado abre el detalle (solicitante, propósito,
  estado) en un modal.
- **RF-04** Gestión de reservas (listar con filtros por fecha/espacio/estado, cancelar, cambiar
  estado) → `ReservationListPage`.
- **RF-05** Reporte de ocupación → `ReportPage` + `OccupancyReportService` (total de reservas,
  horas totales, % de ocupación, espacio con mayor ocupación).

## 7. Seguridad

- **Sanitización de entradas**: `sanitizePlainText()` recorta espacios, elimina `<`/`>` y limita
  longitud antes de guardar texto libre del usuario (nombre del solicitante), como defensa en
  profundidad además del escape automático de Angular en los bindings de plantilla.
- **Sin `innerHTML`/`bypassSecurity*`**: toda la UI usa interpolación y bindings estándar de
  Angular, que escapan HTML por defecto.
- **HttpInterceptor funcional** (`securityHeadersInterceptor`): preparado para cuando exista un
  backend real — evita reenviar credenciales a orígenes distintos de la API propia y marca las
  peticiones como XHR para facilitar validación CSRF en el servidor.
- **IDs no adivinables**: las nuevas reservas usan `crypto.randomUUID()` en vez de contadores
  secuenciales.
- **Angular en modo `strict`** + `noImplicitAny` reduce errores de tipado que suelen derivar en
  vulnerabilidades.

## 8. Decisiones y trade-offs

- **Zoneless change detection**: se usa `provideZonelessChangeDetection()` (sin `zone.js`),
  alineado con signals + `OnPush` en todos los componentes.
- **`@ngrx/entity`** para ambas colecciones (espacios, reservas) simplifica altas/actualizaciones
  y evita reducers manuales de arrays.
- **Tailwind 4** se usa como complemento puntual (utilidades de layout/espaciado) sobre una base
  de SCSS con tokens de diseño (`:root` en `styles.scss`); los componentes complejos (tarjetas,
  formularios, calendario) tienen su propio `.scss` con BEM simplificado para mantener la
  cohesión visual y evitar clases utilitarias interminables en el HTML.
- **Sin `pnpm`/`yarn`**: se usa `npm` para minimizar fricción de instalación en cualquier
  entorno de evaluación.


- No hay persistencia real entre recargas de página (a propósito, según el enunciado).
- No se implementó autenticación/autorización (fuera del alcance funcional descrito).
- El calendario (RF-03) usa una vista de grilla horaria simple; en una siguiente iteración se
  podría añadir vista semanal tipo Gantt y exportación del reporte a CSV/PDF.