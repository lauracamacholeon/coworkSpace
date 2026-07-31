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

No se requiere ninguna variable de entorno ni backend: los datos viven en repositorios en
memoria que simulan latencia de red (ver sección 4).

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

## 9. Mejoras de nivel senior (segunda ronda)

**Alias de importación (`@`)**
`tsconfig.json` define `@core/*`, `@shared/*`, `@features/*`, `@layout/*`, `@env/*` con `baseUrl`.
Los imports que cruzan de carpeta usan el alias (`import { Space } from '@core/domain/entities/space.entity'`);
los imports a un archivo del mismo directorio siguen siendo relativos (`./sibling`) porque ahí el alias
no aporta legibilidad — es una convención deliberada, no una omisión.

**Angular Material + tema moderno**
Tema M3 propio en `styles/_material-theme.scss`, construido con `mat.define-theme` usando las paletas
oficiales **violeta** (primario) y **cyan** (terciario) que Angular Material trae incluidas — sin depender
de ninguna herramienta externa de generación de temas. La combinación busca transmitir "colaborativo,
moderno, profesional", coherente con el dominio de coworking. Los tokens custom del proyecto
(`--color-primary`, `--color-border`, etc.) están puenteados a las variables de sistema de Material
(`--mat-sys-*`), así los componentes propios y los de Material comparten exactamente la misma paleta.
`ButtonComponent`, `SpinnerComponent` y el `ShellComponent` ahora envuelven componentes de Material
(`matButton`, `mat-progress-spinner`, `mat-toolbar`), eliminando la mayoría del SCSS a medida.

**`MatDialog` en vez de modal custom**
El modal hecho a mano se reemplazó por `MatDialog`. `ReservationFormDialogComponent` es un dialog
"smart" que inyecta el `Store` directamente, expone `submitting`/`validationErrors` como signals, y se
autocierra escuchando la acción `createReservationSuccess` en el stream de acciones de NgRx — el
`ReservationFormComponent` de adentro sigue siendo 100% presentacional (solo inputs/outputs), fácil de
testear en aislamiento. `ReservationDetailDialogComponent` muestra el detalle de una reserva del
calendario de la misma forma.

**`MatSnackBar` en vez de toast custom**
`NotificationService` envuelve `MatSnackBar` con una API semántica (`success`/`error`/`info`) y usa
`environment.toastDurationMs` en vez de un valor hardcodeado.

**Guards de rutas**
`spaceExistsGuard` (funcional, `CanActivateFn`) protege `/espacios/:spaceId/calendario`: dispara la carga
de espacios si el store está vacío, espera a que termine de cargar y, si el `spaceId` de la URL no
corresponde a ningún espacio real, redirige a `/espacios` con feedback visible (snackbar) en vez de dejar
que la página intente renderizar un espacio `undefined`.

**Lazy loading — rutas y componentes**
Además del `loadComponent` por ruta ya existente, se agregó `withPreloading(PreloadAllModules)` para
precargar los chunks de las demás rutas en segundo plano tras el primer render. A nivel de componente,
el grid del calendario (`@defer (on viewport; prefetch on idle)`) y las animaciones Lottie
(`@defer (on viewport)` / `(on immediate)`) se cargan solo cuando realmente hacen falta, con
placeholders/skeletons mientras tanto.

**Animaciones Lottie**
`lottie-web` se importa con `import()` dinámico dentro de `LottiePlayerComponent`, por lo que termina en
su propio chunk (~65 KB comprimido) que **no forma parte del bundle inicial** — se confirmó inspeccionando
la salida de `ng build` (aparece únicamente en "Lazy chunk files"). Las dos animaciones (`loading-dots.json`,
`empty-breath.json`) están escritas a mano en formato bodymovin/Lottie válido y viven en `public/lottie/`,
sin depender de ningún CDN externo (el entorno de build no tiene salida a internet salvo a los registries
de paquetes).

**Técnicas de caché**
- `ReadThroughCache<T>` (`core/infrastructure/cache`): envuelve las llamadas "de red" simuladas de los
  repositorios con `shareReplay` y un TTL configurable (`environment.cacheTtlMs`). Múltiples suscriptores
  dentro de la ventana de TTL comparten una sola "petición"; cada mutación (`create`, `updateStatus`)
  invalida la caché explícitamente.
- `CwRouteReuseStrategy` (`core/infrastructure/routing`): reutiliza la instancia del componente para rutas
  marcadas con `data: { reuse: true }` (la lista de espacios), evitando reconstruir el árbol de componentes
  y volver a disparar la carga de datos al navegar de ida y vuelta.

**Tree-shaking**
- `"sideEffects": false` en `package.json`.
- `allowedCommonJsDependencies: ["lottie-web"]` declarado explícitamente en `angular.json` (es la única
  dependencia CommonJS del proyecto; declararla evita el warning de build sin ocultar el trade-off).
- Presupuestos de bundle (`angular.json`) ajustados y verificados: bundle inicial de producción
  **570 KB sin comprimir / ~142 KB transferidos (gzip)**, con Material, NgRx y Lottie incluidos.

**Environments**
`src/environments/environment.ts` (producción) y `environment.development.ts` (desarrollo, vía
`fileReplacements` en `angular.json`) centralizan: latencia simulada de red, TTL de caché, duración de
notificaciones, rango por defecto del reporte y del calendario, y el flag de DevTools de NgRx. Los valores
de negocio en sí (horario laboral 08:00–20:00, duración mínima/máxima de reserva) permanecen como
constantes de dominio en las políticas RN-02/RN-03 — son reglas del enunciado, no configuración de
despliegue, así que viven junto al resto del dominio y no en `environments/`.

## 11. Pulido de UI y UX (tercera ronda)

**Persistencia con `sessionStorage`**
`SessionStorageService` (`core/infrastructure/persistence`) envuelve la Web Storage API con manejo de
errores (modo incógnito, cuota excedida, SSR). `InMemoryReservationRepository` —el único repositorio con
datos realmente generados por el usuario— se hidrata desde `sessionStorage` al construirse y persiste el
array completo en cada mutación (`create`, `updateStatus`). Resultado: refrescar la página (F5) conserva
las reservas creadas/canceladas/completadas por el usuario; cerrar la pestaña las limpia, que es el ciclo
de vida correcto para datos de demo. Se usó `sessionStorage` en vez de `localStorage` deliberadamente por
esa razón. Cubierto por `in-memory-reservation.repository.spec.ts` (incluye un test que construye una
segunda instancia del repositorio para simular explícitamente un refresh de página).

**Modal de confirmación al cancelar**
`ConfirmDialogComponent` (`shared/ui`) es un diálogo de confirmación genérico y reutilizable sobre
`MatDialog`. Cancelar una reserva ahora abre este diálogo con el detalle de la reserva y una advertencia
sobre la penalización por cercanía (RN-04) antes de despachar la acción — cualquier otra acción destructiva
futura puede reutilizar el mismo componente en vez de construir su propio diálogo.

**Selects e inputs "material minimalista"**
Todos los `<select>`/`<input>` nativos de los formularios y filtros (`ReservationFormComponent`, filtros de
`reservation-list.page`, `report.page`, rango de fechas de `calendar.page`) se reemplazaron por
`mat-form-field` (`appearance="outline"`) + `mat-select`/`matInput`, con validación (`mat-error`) integrada
al mismo lenguaje visual que el resto de Material.

**Calendario rediseñado**
`CalendarGridComponent` ahora usa los tokens de color de Material (`--mat-sys-primary-container`, etc.) en
vez de rojo/verde planos, incluye una leyenda explícita (disponible / ocupado) y un estado hover/focus más
claro en los horarios ocupados (elevación + cambio de color al pasar el mouse).

**Hover/active consistentes**
Los botones (`cw-button`) heredan el ripple y los estados de Material por defecto; se agregó además una
transición de elevación sutil (`translateY` + sombra) en las tarjetas de espacios, las tarjetas del
reporte y las filas de la tabla de reservas al pasar el mouse, para reforzar la interactividad sin
recargar visualmente la interfaz.

**Menú hamburguesa en mobile**
`ShellComponent` se reescribió con `MatSidenavModule` (`mode="over"`): bajo los 640px se oculta la
navegación en línea del toolbar y aparece un botón de hamburguesa que abre un drawer lateral con
`mat-nav-list`; el drawer se cierra automáticamente al navegar.

**Presupuestos de bundle**
Los nuevos módulos de Material (`MatSidenav`, `MatSelect`, `MatFormField`, `MatDialog`) añaden peso
justificado; el presupuesto de `angular.json` se ajustó a 750 KB/1.3 MB para reflejar el tamaño real del
bundle inicial de producción (~702 KB sin comprimir / ~166 KB gzip) sin dejar de servir como alarma ante
regresiones genuinas. También se desactivó el *font inlining* de build (`optimization.fonts: false`) para
que la compilación no dependa de acceso a `fonts.googleapis.com` en tiempo de build — los íconos de
Material se siguen cargando en tiempo de ejecución vía el `<link>` en `index.html`.

## 13. Corrección de bugs, modo claro/oscuro e íconos (cuarta ronda)

**Causa raíz del texto cortado**
Tailwind se importaba con su *Preflight* (`@use 'tailwindcss';`), el reset global de CSS que Tailwind aplica
por defecto (`line-height: 1`, márgenes/bordes a cero, etc.). Ese reset competía con la tipografía interna
de Angular Material dentro de `mat-form-field`, produciendo texto e íconos recortados. Se reemplazó por una
importación granular que trae **solo las utilidades** de Tailwind, sin Preflight:
```scss
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
```

**Paleta de marca real (no una aproximación)**
Con los 4 valores exactos del sitio de referencia —`#ffffff` (superficie), `#707070` (texto),
`#91B8C1` (acento terciario), `#100048` (primario)— se generó una paleta M3 tonal completa usando
`@material/material-color-utilities`, el mismo motor que usa la herramienta oficial
`ng generate @angular/material:m3-theme` (ver `src/styles/_m3-palettes.scss`, generada una única vez y
versionada como código). M3 siempre mapea un rol como "primario" a un *tono* fijo (40 en claro, 80 en
oscuro) en vez de al hex literal de la semilla — así es como garantiza contraste WCOK automáticamente;
por eso el primario renderizado es un índigo más claro que `#100048`, y es el comportamiento esperado.

**Modo claro/oscuro**
`ThemeService` (`core/theme`) alterna una clase `dark-theme` en `<html>`, persistida en **`localStorage`**
(a diferencia de las reservas, que usan `sessionStorage` — una preferencia de tema debe sobrevivir a cerrar
el navegador, los datos de demo no). Si no hay preferencia guardada, respeta `prefers-color-scheme` del
sistema operativo la primera vez. `_material-theme.scss` define ambos temas M3 completos (claro y oscuro)
a partir de la misma paleta de marca. El botón de sol/luna vive en el toolbar.

**FontAwesome en vez de Material Icons**
Se reemplazaron todos los `<mat-icon>` (que dependían de cargar la fuente de Google Fonts en tiempo de
ejecución) por `@fortawesome/angular-fontawesome`, con íconos importados individualmente en
`shared/icons/icons.ts` (tree-shakeable) y renderizados como SVG inline — sin depender de ninguna fuente
externa, más robusto además de lo pedido.

**Datepicker de Material**
`provideNativeDateAdapter()` registrado globalmente; los 4 campos de fecha (formulario de reserva, filtro
de la lista de reservas, y los rangos de fecha del reporte y del calendario) ahora usan `mat-datepicker`
con su ícono de calendario, en vez del `<input type="date">` nativo cuyo selector dependía del navegador/SO
y podía no aparecer.

**Footer con versión**
Agregado al `ShellComponent`, con el año actual y `environment.appVersion`.

**Línea fuera de lugar al completar/cancelar**
La tabla de reservas usaba `border-collapse: collapse` junto con una transición de `background-color` en
hover. Es una combinación con un bug de renderizado conocido: cuando una sola fila se re-renderiza (por
ejemplo al actualizar su estado vía NgRx), algunos navegadores repintan solo esa fila y dejan una línea de
1px "fantasma" donde antes había un borde compartido con la fila vecina. Se cambió a
`border-collapse: separate; border-spacing: 0;`, la solución estándar para esta clase de artefacto.

**Hover/active y `mat-select`**
Con el bug de Preflight corregido, los estados de hover/focus/ripple nativos de Material (botones, ítems
de navegación, `mat-select`) vuelven a renderizarse correctamente y heredan automáticamente la nueva
paleta de marca — no requieren estilos adicionales, es una consecuencia directa del tema M3 centralizado.

## 15. Paleta definitiva y tabla profesional (quinta ronda)

**Por qué se veía "morado"**
`#100048` es, técnicamente, un índigo/violeta muy oscuro (HCT/HSL lo ubica en esa familia de tono). M3
preserva el tono/matiz de la semilla al generar la paleta — por eso, usado como color **primario**
(el que domina botones y toolbar), el resultado inevitablemente se percibía como "morado", sin importar
qué tan correcta fuera la derivación técnica.

**Solución: invertir qué color protagoniza**
Se intercambiaron los roles: ahora **`#91B8C1`** (el teal suave) es el color **primario** — el que se ve en
botones, toolbar y elementos interactivos — y **`#100048`** pasó a ser el acento **terciario**, usado con
más moderación (por ejemplo, para reforzar acentos o estados oscuros). El resultado es una paleta que se
lee como "azul/teal profesional y calmo" en vez de violeta, sin dejar de usar exactamente los 4 colores
que diste — simplemente cambiando cuál lidera visualmente. La paleta se regeneró completa (`_m3-palettes.scss`)
con la misma herramienta (`material-color-utilities`) que ya se usaba.

**Tabla de reservas → `MatTableModule`**
La línea "fuera de lugar" al completar/cancelar (RN visible en tu captura) venía de una tabla HTML armada a
mano. En vez de seguir parchando CSS, se migró a `MatTableModule` (`mat-table`, `matColumnDef`,
`matRowDef`): Material dibuja el borde de cada fila como una única regla en el elemento `<tr>`, no como dos
bordes de celdas adyacentes que pueden desincronizarse visualmente en un re-render parcial — así se
resuelve la causa raíz, no el síntoma. De paso, la tabla ahora es más consistente con el resto del sistema
de diseño Material (misma tipografía, mismo hover, mismo look que `mat-select`/`mat-form-field`).

**Badges conscientes del tema**
Los tonos "éxito"/"advertencia" de `cw-badge` (sin rol equivalente en M3) ahora tienen una variante oscura
explícita vía `:host-context(.dark-theme)`, así "Completada"/pendiente siguen siendo legibles en modo
oscuro en vez de quedar con un verde clarito ilegible sobre fondo oscuro.

## 16. Alcance no cubierto / próximos pasos

- No hay persistencia real entre recargas de página (a propósito, según el enunciado).
- No se implementó autenticación/autorización (fuera del alcance funcional descrito).
- El calendario (RF-03) usa una vista de grilla horaria simple; en una siguiente iteración se
  podría añadir vista semanal tipo Gantt y exportación del reporte a CSV/PDF.
