# Arquitectura de Vaelthyra: Guardianes Elementales

Revisión: 30 de noviembre de 2026. Proyecto ISC-305, equipo **Los Ángeles Azules**.

Las fases 1 a 13 del plan de backend están implementadas. Posteriormente se incorporaron la vista `/zona` y el inicio de sesión real en `/login`, que guarda el JWT y redirige a la primera vista del juego.

## Contexto y referentes

El proyecto se encuentra en `C:\Proyecto_Sistemas_Expertos`. El plan utilizado fue `PLAN_BACKEND (1).md`, versión 2, del 30 de noviembre de 2026. Se mantuvo la distribución de responsabilidades revisada en `ISC305-Programacion-Web`, con énfasis en:

| Referencia de clase | Aplicación |
|---|---|
| `unidad-02/Tareas_Casa/Practica-05/RESPUESTAS.md` | Ruta → middleware → controlador → servicio → persistencia; errores comunes. |
| `unidad-02/Practica 08/src/` | Carpetas por responsabilidad, Express y lógica separada. |
| `unidad-02/Tareas_Casa/Practica 06/src/` | Reglas reutilizables, operaciones transaccionales y persistencia. |
| `unidad-03/Practica 09/Practica 09/src/services/auth.service.js` | Registro, bcrypt y autenticación en servicios. |
| `unidad-03/Practica 09/Practica 09/src/models/usuarios.models.js` | Modelos y relaciones fuera de rutas y controladores. |

El plan solicitado sustituyó SQL directo con `pg.Pool` por Sequelize 6 sobre el driver `pg`. Se mantienen módulos ES, PostgreSQL 16, React/Vite y Docker Compose. El backend sigue siendo una sola aplicación organizada en capas, sin microservicios.

## Recorrido y responsabilidades

```mermaid
flowchart LR
    Cliente[Cliente HTTP o frontend] --> Globales[Registro, CORS, Gzip y parseo JSON]
    Globales --> Ruta[Ruta REST]
    Ruta --> Compuertas[JWT y validación Zod]
    Compuertas --> Controlador[Controlador]
    Controlador --> Servicio[Servicio de aplicación]
    Servicio --> Reglas[Funciones puras del juego]
    Servicio --> Modelo[Modelos Sequelize]
    Modelo --> DB[(PostgreSQL)]
    Servicio --> Externo[Cliente Open-Meteo y caché]
    Servicio --> Controlador
    Controlador --> Vista[Vista JSON]
    Vista --> Cliente
```

| Ubicación | Responsabilidad | Límite |
|---|---|---|
| `server.js` | Autenticar la conexión antes de escuchar; diez intentos, separados por tres segundos; cierre de conexiones. | No registra rutas ni decide reglas del juego. |
| `app.js` | Registrar middleware y routers; componer la aplicación. | No consulta el ORM. |
| `config/entorno.js` | Cargar dotenv, validar variables y exportarlas congeladas. | Único lector de `process.env` en el código de aplicación. |
| `config/db.js` | Configurar Sequelize y su pool. | No contiene consultas por recurso. |
| `routes/` | Método y URL → middleware → controlador. | Sin reglas de negocio ni consultas. |
| `middlewares/` | Registro HTTP, JWT, validación, 404 y traducción de errores a HTTP. | No decide daño, captura ni recompensas. |
| `validations/` | Esquemas Zod con tipos, formatos y sanitización. | Los cuerpos usan `.strict()`; no ejecutan operaciones del negocio. |
| `controllers/` | Leer `req`, llamar al servicio, usar vistas y responder con estado HTTP. | No acceden a modelos. |
| `services/` | Coordinar reglas, transacciones y persistencia; verificar propiedad. | No reciben `req` ni `res`. |
| `services/reglas/` | Fórmulas puras con aleatoriedad inyectable. | Sin HTTP, ORM ni red. |
| `models/` | Entidades, validaciones del ORM y relaciones. | El esquema lo versionan las migraciones; no se usa `sync()`. |
| `views/` | Seleccionar campos públicos y formar JSON. | No consultan la base; excluyen hashes e identificadores de propiedad. |
| `database/` | Ejecutar migraciones y semillas pendientes de forma transaccional. | No corre por solicitud HTTP. |
| `integraciones/` | Cliente HTTP con timeout y validación de respuesta. | No decide reglas del juego. |
| `utils/` | Logs y errores tipados. | Sin decisiones específicas del juego. |

El middleware de validación coloca cuerpos y parámetros limpios en `req.body` y `req.params`. En Express 5 las consultas limpias se guardan en `req.consulta`, sin intentar sobrescribir `req.query`.

## Estructura real del backend

Se omiten `node_modules/`, `.git/`, `.env` y archivos compilados.

```text
backend/
├── db/
│   ├── 01_schema.sql
│   └── 02_seed.sql
├── docs/
│   └── Vaelthyra.postman_collection.json
├── scripts/
│   ├── asegurar-dependencias.js
│   └── probar-integracion.js
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── entorno.js
│   ├── controllers/
│   │   ├── clima.controlador.js
│   │   ├── compras.controlador.js
│   │   ├── criaturas.controlador.js
│   │   ├── curaciones.controlador.js
│   │   ├── encuentros.controlador.js
│   │   ├── especies.controlador.js
│   │   ├── exploraciones.controlador.js
│   │   ├── objetos.controlador.js
│   │   ├── personajes.controlador.js
│   │   ├── salud.controlador.js
│   │   ├── sesiones.controlador.js
│   │   ├── usuarios.controlador.js
│   │   └── zonas.controlador.js
│   ├── database/
│   │   ├── migraciones/
│   │   │   ├── 001-crear-usuarios.js
│   │   │   ├── 002-crear-catalogo.js
│   │   │   ├── 003-crear-mundo.js
│   │   │   ├── 004-crear-personajes.js
│   │   │   ├── 005-crear-criaturas.js
│   │   │   ├── 006-crear-encuentros.js
│   │   │   └── 007-crear-progreso.js
│   │   ├── semillas/
│   │   │   ├── 001-objetos.js
│   │   │   ├── 002-especies.js
│   │   │   ├── 003-zonas.js
│   │   │   ├── 004-conexiones.js
│   │   │   ├── 005-apariciones.js
│   │   │   ├── 006-zona-objetos.js
│   │   │   └── 007-fragmentos-lore.js
│   │   ├── datosSemilla.js
│   │   ├── migrar.js
│   │   └── semillasUtil.js
│   ├── integraciones/
│   │   └── clima.cliente.js
│   ├── integrations/
│   ├── middleware/
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── middleware.js
│   │   ├── registro.middleware.js
│   │   └── validacion.middleware.js
│   ├── models/
│   │   ├── apariciones.models.js
│   │   ├── conexionesZonas.models.js
│   │   ├── criaturas.models.js
│   │   ├── encuentros.models.js
│   │   ├── especies.models.js
│   │   ├── fragmentosDesbloqueados.models.js
│   │   ├── fragmentosLore.models.js
│   │   ├── historial.models.js
│   │   ├── index.js
│   │   ├── inventario.models.js
│   │   ├── legendariosResueltos.models.js
│   │   ├── objetos.models.js
│   │   ├── personajes.models.js
│   │   ├── salud.models.js
│   │   ├── usuarios.models.js
│   │   ├── zonaObjetos.models.js
│   │   ├── zonas.models.js
│   │   └── zonasDesbloqueadas.models.js
│   ├── repositories/
│   ├── routes/
│   │   ├── clima.router.js
│   │   ├── compras.router.js
│   │   ├── criaturas.router.js
│   │   ├── curaciones.router.js
│   │   ├── encuentros.router.js
│   │   ├── especies.router.js
│   │   ├── exploraciones.router.js
│   │   ├── objetos.router.js
│   │   ├── personajes.router.js
│   │   ├── salud.router.js
│   │   ├── sesiones.router.js
│   │   ├── usuarios.router.js
│   │   └── zonas.router.js
│   ├── services/
│   │   ├── reglas/
│   │   │   ├── aleatorio.js
│   │   │   ├── captura.reglas.js
│   │   │   ├── combate.reglas.js
│   │   │   ├── elementos.reglas.js
│   │   │   ├── estadisticas.reglas.js
│   │   │   ├── exploracion.reglas.js
│   │   │   └── progreso.reglas.js
│   │   ├── clima.services.js
│   │   ├── compras.services.js
│   │   ├── contexto.services.js
│   │   ├── criaturas.services.js
│   │   ├── curaciones.services.js
│   │   ├── encuentros.services.js
│   │   ├── encuentrosContexto.services.js
│   │   ├── especies.services.js
│   │   ├── exploraciones.services.js
│   │   ├── historial.services.js
│   │   ├── objetos.services.js
│   │   ├── personajes.services.js
│   │   ├── progreso.services.js
│   │   ├── salud.services.js
│   │   ├── sesiones.services.js
│   │   ├── ubicacion.services.js
│   │   └── usuarios.services.js
│   ├── utils/
│   │   ├── ErrorAplicacion.js
│   │   └── logger.js
│   ├── validations/
│   │   ├── catalogo.validation.js
│   │   ├── compras.validation.js
│   │   ├── comunes.validation.js
│   │   ├── criaturas.validation.js
│   │   ├── encuentros.validation.js
│   │   ├── personajes.validation.js
│   │   └── usuarios.validation.js
│   ├── views/
│   │   ├── clima.vista.js
│   │   ├── compras.vista.js
│   │   ├── criaturas.vista.js
│   │   ├── curaciones.vista.js
│   │   ├── encuentros.vista.js
│   │   ├── especies.vista.js
│   │   ├── exploraciones.vista.js
│   │   ├── historial.vista.js
│   │   ├── objetos.vista.js
│   │   ├── personajes.vista.js
│   │   ├── respuesta.vista.js
│   │   ├── sesiones.vista.js
│   │   ├── ubicacion.vista.js
│   │   └── usuarios.vista.js
│   ├── app.js
│   └── server.js
├── test/
│   ├── captura.reglas.test.js
│   ├── clima.test.js
│   ├── combate.reglas.test.js
│   ├── elementos.reglas.test.js
│   ├── estadisticas.reglas.test.js
│   ├── exploracion.reglas.test.js
│   ├── infraestructura.test.js
│   ├── integracion.test.js
│   └── progreso.reglas.test.js
├── .dockerignore
├── Dockerfile
├── package-lock.json
└── package.json
```

En la raíz están `.env.example`, `docker-compose.yml`, `README.md` y este documento. La configuración local `.env` no se versiona y no se modificó.

El frontend conserva `src/main.jsx`, `App.jsx`, `pages/Inicio.jsx`, `services/salud.services.js`, `validations/auth.validation.js`, estilos y recursos. `Inicio.jsx` sigue consultando `/api/salud`. `pages/Login.jsx` gestiona el formulario y la navegación; `services/auth.services.js` envía las credenciales a `/api/v1/sesiones` mediante el cliente HTTP común y guarda el JWT antes de redirigir a `/zona`. `services/zona.services.js` obtiene y adapta los datos para `pages/Zona.jsx`, que usa el componente `BarraProgreso` y muestra las acciones permitidas por el backend.

El cliente común agrega `Authorization: Bearer <token>` desde la clave `vaelthyra.token` de `localStorage`. Si una petición recibe 401, elimina ese token únicamente si sigue siendo el mismo que envió; una respuesta antigua no puede borrar una sesión recién iniciada. El login muestra los errores de la API y bloquea nuevos envíos mientras espera. La cuenta sin personaje se autentica normalmente y la vista Zona muestra el estado «Aún no eres Custodio».

El flujo de login se verificó en Chrome contra una API y PostgreSQL temporales, incluyendo la navegación a Zona y persistencia al recargar, errores de credenciales y red, respuestas sin token, expiración y protección ante respuestas 401 antiguas. ESLint y la compilación del frontend pasaron sin errores.

## Persistencia y relaciones

Hay siete migraciones y siete semillas. Las ejecuciones se registran en `migraciones_aplicadas`; volver a ejecutarlas omite lo ya aplicado. El ejecutor utiliza una transacción por archivo y un bloqueo asesor para serializar ejecuciones sobre la misma base. Los IDs de semillas relacionadas se resuelven por `codigo`.

| Migración | Tablas |
|---|---|
| 001 | `usuarios` |
| 002 | `objetos`, `especies` |
| 003 | `zonas`, `conexiones_zonas`, `apariciones`, `zona_objetos` |
| 004 | `personajes`, `inventario`, `zonas_desbloqueadas` |
| 005 | `criaturas` |
| 006 | `encuentros`, `legendarios_resueltos` |
| 007 | `fragmentos_lore`, `fragmentos_desbloqueados`, `historial` |

Usuario–Personaje es 1:1. Personaje tiene criaturas, encuentros e historial en relaciones 1:N. Zona–Zona, Zona–Especie, Zona–Objeto y Personaje–Objeto usan relaciones N:M con tablas intermedias. Los modelos y asociaciones se importan desde `models/index.js`.

`especies` es el catálogo; `criaturas` son los ejemplares de los jugadores. Una salvaje existe en `encuentros` hasta su captura. La base aplica claves foráneas, restricciones CHECK, posiciones únicas diferibles y un índice parcial para permitir solo un encuentro activo por personaje. Las posiciones diferibles permiten intercambiar dos criaturas sin violar la unicidad al confirmar.

`db:revertir` revierte la última migración. También invalida el registro de las semillas de las tablas retiradas, de modo que pueden repoblarse tras aplicar la migración otra vez. Esta operación puede eliminar datos y se documenta como herramienta de desarrollo.

Los SQL de `backend/db/` contienen únicamente comentarios hacia las migraciones; se mantienen para conservar el montaje de Compose. `queries/` y el antiguo pool directo se eliminaron.

## Transacciones, autorización y recorridos

Todas las escrituras del jugador bloquean primero su fila de personaje con `FOR UPDATE`. Los turnos bloquean además el encuentro propio y comprueban estado y número. Esto serializa compras, viajes, capturas y cambios de equipo del mismo dueño. Las funciones auxiliares reciben y propagan `transaction` a todas sus operaciones.

La creación del personaje bloquea el usuario, comprueba que aún no tenga uno y crea personaje, criatura inicial, inventario, historial y primer fragmento en una misma transacción.

```text
POST /api/v1/encuentros/:id/capturas
 → JWT válido
 → validar id, turno y objeto con Zod
 → controlador
 → servicio: bloquear personaje y encuentro propio
 → comprobar estado, turno y sello disponible
 → descontar sello y aplicar regla de captura
 → éxito: criatura, progreso, historial y lore
 → fallo: respuesta de la salvaje, vínculo y posible derrota
 → confirmar transacción
 → vista JSON con resultado, encuentro, eventos y probabilidad
```

Un fallo intermedio hace rollback: el sello, el saldo, el turno y los registros relacionados se conservan como estaban. Las respuestas de acciones incluyen `eventos` en español y la fotografía del estado resultante.

JWT usa HS256, incluye `sub` con el usuario y tiene vigencia configurable. Las contraseñas se guardan con bcrypt y diez rondas; la validación considera el límite de 72 bytes de bcrypt. Las rutas identifican al dueño desde el token y no aceptan IDs de dueño del cliente. Una criatura o un encuentro ajenos responde 404. Las credenciales incorrectas siempre producen el mismo mensaje.

## Reglas y sistema basado en conocimiento

El ciclo elemental es Ascua → Raíz → Vendaval → Corriente → Ascua. La ventaja vale 1.5, la desventaja 0.75 y Velo es neutro. Las estadísticas escalan por nivel; el daño usa variación aleatoria y un mínimo de uno. La captura combina HP restante, sello, elemento, rareza y nivel, y limita su probabilidad entre 0.05 y 0.95.

La criatura activa es la primera del equipo, por posición, con HP. Si cae, entra la siguiente automáticamente. El vínculo resta al Custodio `ceil(daño × 0.15)` de vitalidad. La derrota regresa al punto guardado y no elimina criaturas. El equipo admite como máximo seis y conserva al menos una; la curación en santuario restaura también el depósito.

Los catálogos, probabilidades y requisitos son la base de conocimiento. Las funciones puras de `services/reglas/` deciden acceso, progreso y resultados. Los servicios coordinan esas decisiones con el estado persistido. Los rangos de la Orden y los siete fragmentos de lore se desbloquean por hitos sin duplicar registros.

Para los requisitos de especies se cuentan especies distintas propias y capturas registradas en el historial; liberar una captura no borra ese progreso. La criatura inicial también forma parte de las especies obtenidas. Los legendarios ya resueltos se excluyen de las apariciones. Si una lista queda vacía, explorar devuelve `NADA`. Nyxvael permite el fragmento final tanto al capturarlo como al derrotarlo.

## Respuestas y diagnóstico

Éxito: `{ "ok": true, "datos": ... }`.

Error: `{ "ok": false, "mensaje": "...", "codigo": "..." }`, con `detalles: [{ campo, mensaje }]` cuando procede.

| Código | HTTP |
|---|---|
| `VALIDACION` | 400 |
| `NO_AUTENTICADO` | 401 |
| `PROHIBIDO` | 403 |
| `NO_ENCONTRADO` | 404 |
| `CONFLICTO` | 409 |
| `CUERPO_EXCESIVO` | 413 |
| `REGLA` | 422 |
| `ERROR_INTERNO` | 500 |

`ErrorAplicacion` solo conoce tipos de fallo, no HTTP. El manejador global realiza la traducción. Los errores internos se registran sin devolver sus detalles al cliente.

La excepción de compatibilidad es `GET /api/salud`: su modelo ejecuta `SELECT 1` mediante Sequelize y devuelve `{ ok: true, db: true }` con 200 o `{ ok: false, db: false }` con 500. Este diagnóstico no comprueba por sí solo que todas las migraciones estén aplicadas.

## Configuración, logs y servicio externo

`DATABASE_URL` y `JWT_SECRET` son obligatorios; el secreto requiere al menos 32 caracteres útiles. `PORT` vale 3000 por defecto. `JWT_EXPIRA` usa duraciones como `30m` o `2h`. `LOG_NIVEL` admite DEBUG, INFO, WARN o ERROR. `CORS_ORIGEN` es `http://localhost:5173` por defecto y las coordenadas de clima son 14.0723 / -87.1921. Todos los valores de ejemplo están en `.env.example`.

Compose publica PostgreSQL en 5432, la API en 3000 y Vite en 5173. El backend se conecta al host `db`; el proxy de Vite reenvía `/api` a `http://backend:3000`. El backend espera la comprobación de salud de la base antes de iniciar `predev`, que aplica migraciones y semillas. La imagen usa Node 24 e instala con `npm ci` y versiones directas fijadas.

`scripts/asegurar-dependencias.js` comprueba al arrancar la huella del manifiesto, el archivo de bloqueo y la plataforma/ABI de Node. Si el volumen persistente de dependencias corresponde a otra instalación, ejecuta `npm ci` antes de `predev` y registra la nueva huella. Así una imagen reconstruida puede reutilizar un volumen anterior sin quedarse con paquetes ausentes. La comprobación no modifica el volumen de PostgreSQL.

Cada log tiene fecha ISO y nivel. Las respuestas 2xx/3xx se registran en INFO, 4xx en WARN y 5xx en ERROR, con duración. No se registran cuerpos ni encabezados; se omiten las consultas de las URL y se ocultan secretos y conexiones. Las consultas de usuarios omiten sus datos sensibles del registro SQL.

Open-Meteo se consulta con `current=temperature_2m,precipitation,wind_speed_10m`, Celsius, milímetros y km/h, con timeout de tres segundos. El servicio agrupa llamadas concurrentes y conserva el resultado durante 30 minutos. La lluvia favorece Corriente, el calor Ascua y el viento Vendaval; pueden coexistir efectos. En calma se favorece Raíz. Si falla la red, se devuelve `fuente: "neutro"` y el juego continúa.

## Estado por fase y evidencias

| Fase | Estado y evidencia |
|---|---|
| 1. Base común | Implementada; entorno, logs, errores, validación y Gzip probados. |
| 2. ORM y migraciones | Implementada; dos ejecuciones, reversión y reaplicación sobre PostgreSQL 16. |
| 3. Modelos y semillas | Implementada; conteos 8/28/10/18/7 y consultas con destinos. |
| 4. Usuarios y sesiones | Implementada; bcrypt, JWT, credenciales, duplicados y tokens inválidos/vencidos. |
| 5. Catálogo y personaje | Implementada; filtros, creación atómica, campos extra e iniciales válidas. |
| 6. Reglas puras | Implementada; seis archivos de pruebas de reglas con RNG fijo. |
| 7. Mundo | Implementada; conexiones, requisitos y punto de reaparición. |
| 8. Exploración | Implementada; eventos, encuentro único y listas sin candidatos. |
| 9. Combate | Implementada; turnos concurrentes, curación, huida y derrota conservando criaturas. |
| 10. Captura | Implementada; HP conservado, sellos, depósito y rollback. |
| 11. Gestión y progreso | Implementada; equipo, santuario, compras, niveles, rangos, historial y siete fragmentos. |
| 12. Integración externa | Implementada; parámetros de Open-Meteo, caché, caída simulada y consulta real verificada. |
| 13. Cierre | Entregados README, esta arquitectura, plantilla y Postman con 37 solicitudes. |

`npm test` aprueba 23 pruebas y omite explícitamente la integración con base. `npm run test:integracion` crea su propio contenedor PostgreSQL y cubre 15 escenarios; no modifica la configuración ni los datos del proyecto. Se comprobaron además sintaxis, composición Docker, construcción de la imagen y arranque del contenedor del backend. La colección de Postman se validó como JSON; la guía del README describe su ejecución manual, sin afirmar una ejecución desde la interfaz de Postman.

`npm audit --audit-level=high` no reporta vulnerabilidades altas ni críticas. Permanecen cuatro moderadas: dos asociadas a `nodemon`/`minimatch` y dos a `sequelize`/`uuid`. No se aplicó `audit fix --force` porque propone volver a versiones anteriores de esas herramientas.

Swagger era opcional y no se implementó. Quedan pendientes las vistas de creación del Custodio, encuentro, equipo, tienda e historial, el endurecimiento de producción y la publicación del servicio. No quedan módulos obligatorios del backend pendientes.

Referencias oficiales: [Sequelize 6: migraciones](https://sequelize.org/docs/v6/other-topics/migrations/), [transacciones](https://sequelize.org/docs/v6/other-topics/transactions/), [Open-Meteo](https://open-meteo.com/en/docs), [Zod](https://zod.dev/basics) y [Express](https://expressjs.com/en/5x/api/).
