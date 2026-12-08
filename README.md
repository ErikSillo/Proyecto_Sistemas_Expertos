# Vaelthyra: Guardianes Elementales

Proyecto Integrador ISC-305 · Programación Web · III PAC 2026. Equipo: **Los Ángeles Azules**.

API REST del juego implementada conforme al plan de backend, fases 1 a 13. Incluye usuarios, mundo, personaje, exploración, combate, captura, equipo, inventario, curación, compras, progreso, historia e integración con clima real.

El frontend incluye registro, inicio de sesión, creación del Custodio, escenas 2D interactivas con Phaser para las zonas del mapa, vistas interiores en Aldea Lumyr (`/santuario`, `/tienda` con Bram el Mercader y `/gremio` con tablón de misiones), combate por turnos con técnica elemental especial y relevo de criaturas, consejero táctico basado en reglas (**Oráculo de Lumyr**, activable/desactivable desde `/ajustes`), audio procedural, guía rápida inicial, logros (`/logros`), equipo, inventario, progreso y bestiario. La arquitectura del backend está en [ARQUITECTURA.md](ARQUITECTURA.md).

## Ejecutar con Docker

Requiere Docker Desktop iniciado y Git. Desde la raíz del repositorio:

```powershell
# Solo si todavía no existe .env:
Copy-Item .env.example .env

docker compose up --build
```

Si `.env` ya existe, conserva su contenido. `JWT_SECRET` debe contener al menos 32 caracteres; las variables nuevas de configuración tienen los valores predeterminados de `.env.example`.

- Frontend existente: http://localhost:5173
- Inicio de sesión: http://localhost:5173/login
- Vista principal del juego: http://localhost:5173/zona
- Diagnóstico: http://localhost:3000/api/salud
- Documentación OpenAPI: http://localhost:3000/api/docs (y http://localhost:3000/api/docs/openapi.json)
- Recursos del juego: http://localhost:3000/api/v1

El backend usa `predev` para ejecutar migraciones y semillas pendientes antes de abrir el servidor. PostgreSQL conserva los datos en `pgdata`. El esquema ya no se crea desde los SQL de `backend/db/`; esos archivos solo remiten a `backend/src/database/`.

Antes de iniciar, el contenedor comprueba una huella de `package.json`, `package-lock.json` y la plataforma de Node. Si el volumen de `node_modules` conserva otra instalación, ejecuta `npm ci` y actualiza la huella. Los arranques siguientes reutilizan esa instalación mientras coincida. Después de cambiar dependencias o el Dockerfile, ejecuta `docker compose up -d --build backend` para reconstruir y recrear el backend conservando la base de datos.

```powershell
docker compose logs -f backend
docker compose down
```

Para aplicar cambios de esquema o datos en un contenedor activo:

```powershell
docker compose exec backend npm run db:migrar
docker compose exec backend npm run db:sembrar
```

`db:revertir` revierte únicamente la última migración y elimina sus tablas. Úsalo sobre una base de desarrollo preparada para esa operación. Para reiniciar completamente los datos de desarrollo, `docker compose down -v` elimina el volumen de esa instancia; el siguiente `docker compose up --build` crea la base otra vez.

## Ejecutar el backend con Node

Usa Node 24, instala con `npm ci` desde `backend/` y proporciona las variables de entorno. El objeto de configuración solo se construye en `src/config/entorno.js`. Para una base PostgreSQL local de desarrollo que coincida con los datos de ejemplo, se puede cargar la plantilla sin modificar tu `.env`:

```powershell
cd backend
npm ci
node --env-file=../.env.example src/database/migrar.js migraciones
node --env-file=../.env.example src/database/migrar.js semillas
node --env-file=../.env.example src/server.js
```

La plantilla contiene credenciales de ejemplo. Para otra base, exporta `DATABASE_URL` y `JWT_SECRET` en el entorno o utiliza tu propio archivo de variables no versionado. `npm start` inicia el servidor con el entorno disponible; las migraciones no se ejecutan implícitamente con ese comando.

## Contratos y reglas

Los recursos del juego responden `{ "ok": true, "datos": ... }`. Los errores responden `{ "ok": false, "mensaje": "...", "codigo": "..." }`; la validación puede incluir `detalles` por campo. Los códigos HTTP usados son 400, 401, 403, 404, 409, 413, 422 y 500. `GET /api/salud` conserva exclusivamente `{ ok, db }` con 200 o 500.

Después de `POST /api/v1/sesiones`, envía `Authorization: Bearer <token>`. El personaje se obtiene del usuario autenticado; las rutas no reciben `usuarioId` ni `personajeId`. Las acciones sobre criaturas y encuentros comprueban pertenencia. Los cuerpos rechazan campos adicionales.

- Un usuario tiene un personaje. Empieza en Aldea Lumyr, con 200 esquirlas, una criatura inicial al nivel 5, cinco Sellos Rúnicos y tres Esencias de Sanación.
- El equipo tiene de una a seis criaturas; las capturas adicionales van al depósito. Se reorganiza en zonas con curación. Las posiciones ocupadas se intercambian dentro de una transacción.
- Antes del primer turno se elige una criatura con HP del equipo o del depósito. El servidor decide si la criatura salvaje ataca o se defiende antes de resolver las acciones. La defensa reduce a la mitad el daño del turno, con redondeo hacia arriba.
- Cada acción envía el `turno` actual. Un turno repetido o un encuentro terminado produce 409. Tras vencer, puedes gastar un sello en un intento de captura o cerrar el encuentro. Si ya tienes la especie capturada, tu criatura gana un nivel en su ubicación actual. Si tienes varias de esa especie, gana el nivel la de mayor nivel y, en caso de empate, la más antigua.
- La derrota devuelve al Custodio a su punto de reaparición, conserva las criaturas y deja al menos 25 de vitalidad. El santuario restaura gratis la vitalidad y todas las criaturas, incluidas las del depósito.
- Las operaciones del mismo personaje bloquean su fila y confirman todos sus cambios juntos. Si falla una captura, compra o registro de progreso, se revierte la operación.
- El clima modifica los pesos de aparición. Se almacena durante 30 minutos; si Open-Meteo falla se usa un clima neutro y la exploración continúa.

Los datos iniciales son los del plan: **8 objetos, 28 especies, 10 zonas, 18 conexiones dirigidas y 7 fragmentos de lore**. Los valores de las fórmulas se encuentran en `services/reglas/` y los catálogos en `database/datosSemilla.js`.

## API disponible

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/v1/usuarios` | Pública |
| `POST` | `/api/v1/sesiones` | Pública |
| `GET` | `/api/v1/especies` | Pública |
| `GET` | `/api/v1/especies/:codigo` | Pública |
| `GET` | `/api/v1/objetos` | Pública |
| `POST` | `/api/v1/personajes` | JWT |
| `GET` | `/api/v1/personajes/actual` | JWT |
| `GET` | `/api/v1/personajes/actual/ubicacion` | JWT |
| `PUT` | `/api/v1/personajes/actual/ubicacion` | JWT |
| `PUT` | `/api/v1/personajes/actual/punto-reaparicion` | JWT |
| `GET` | `/api/v1/personajes/actual/inventario` | JWT |
| `GET` | `/api/v1/personajes/actual/historial` | JWT |
| `GET` | `/api/v1/personajes/actual/fragmentos` | JWT |
| `GET` | `/api/v1/personajes/actual/logros` | JWT |
| `POST` | `/api/v1/personajes/actual/logros/:codigo/reclamar` | JWT |
| `GET` | `/api/v1/personajes/actual/misiones` | JWT |
| `POST` | `/api/v1/personajes/actual/misiones/:codigo/aceptar` | JWT |
| `POST` | `/api/v1/personajes/actual/misiones/:codigo/completar` | JWT |
| `GET` | `/api/v1/zonas` | JWT |
| `POST` | `/api/v1/exploraciones` | JWT |
| `GET` | `/api/v1/encuentros/activo` | JWT |
| `POST` | `/api/v1/encuentros/:id/elecciones` | JWT |
| `POST` | `/api/v1/encuentros/:id/relevos` | JWT |
| `POST` | `/api/v1/encuentros/:id/ataques` | JWT |
| `POST` | `/api/v1/encuentros/:id/especiales` | JWT |
| `POST` | `/api/v1/encuentros/:id/capturas` | JWT |
| `POST` | `/api/v1/encuentros/:id/defensas` | JWT |
| `POST` | `/api/v1/encuentros/:id/cierres` | JWT |
| `POST` | `/api/v1/encuentros/:id/curaciones` | JWT |
| `POST` | `/api/v1/encuentros/:id/huidas` | JWT |
| `GET` | `/api/v1/criaturas` | JWT |
| `GET` | `/api/v1/criaturas/:id` | JWT |
| `PUT` | `/api/v1/criaturas/:id` | JWT |
| `POST` | `/api/v1/criaturas/:id/curaciones` | JWT |
| `DELETE` | `/api/v1/criaturas/:id` | JWT |
| `POST` | `/api/v1/curaciones` | JWT |
| `POST` | `/api/v1/compras` | JWT |
| `GET` | `/api/v1/clima` | JWT |
| `GET` | `/api/docs` | Pública |
| `GET` | `/api/docs/openapi.json` | Pública |
| `GET` | `/api/salud` | Pública |

Filtros admitidos: especies (`elemento`, `rareza`, `inicial`), objetos (`tipo`, `enVenta`), criaturas (`ubicacion`), inventario (`tipo`) e historial (`tipo`, `pagina`, `limite`). Las consultas booleanas usan `true` o `false`; el historial admite de 1 a 50 registros por página, diez por defecto.

## Postman y recorrido manual

Importa [backend/docs/Vaelthyra.postman_collection.json](backend/docs/Vaelthyra.postman_collection.json), formato Postman v2.1. Contiene 37 solicitudes organizadas en 13 carpetas. Las variables `baseUrl`, `email`, `password`, `nombre` y `especieInicial` tienen ejemplos editables. `POST /sesiones` guarda automáticamente `token`. Explorar, consultar el encuentro y actuar actualizan `encuentroId` y `turno`. Listar criaturas guarda la primera en `criaturaId`.

Ejecuta este recorrido por solicitudes; la colección completa contiene acciones alternativas que requieren distintos estados del juego:

1. **Usuarios → Registrar usuario**, luego **Sesiones → Iniciar sesión y guardar token**. Si ya se registró ese correo, inicia sesión sin volver a registrarlo.
2. **Personajes → Crear Custodio** con una inicial: `ASCUALAR`, `TERROZ`, `MAREJIL` o `BRISALIN`.
3. **Criaturas → Listar criaturas** y **Personajes → Consultar ubicación y acciones**.
4. Con `zonaDestino=SENDERO_SUSURROS`, ejecuta **Personajes → Viajar a zona conectada**.
5. Ejecuta **Exploraciones → Explorar** hasta obtener `CRIATURA`. Las respuestas `NADA` y `OBJETO` son resultados normales.
6. En **Encuentros**, elige tu criatura y combate usando el turno actualizado por los scripts. Cuando la criatura salvaje llegue a 0 HP, usa **Intentar captura** o **Cerrar victoria**.
7. Consulta tus criaturas e inventario. Al terminar el encuentro, cambia `zonaDestino` a `ALDEA_LUMYR` y regresa por la ruta conectada.
8. Ejecuta **Curaciones → Curar todas las criaturas en santuario**.
9. Consulta historial y fragmentos para observar el progreso persistido.

Liberar una criatura es una operación independiente de demostración. La API impide liberar la última del equipo o hacerlo durante un encuentro.

También puedes iniciar sesión desde `/login` con un usuario ya registrado. El frontend consume `POST /api/v1/sesiones`, guarda el token en `localStorage` como `vaelthyra.token` y redirige a `/zona` o a la creación del Custodio, según la cuenta; no necesitas copiar el JWT desde Postman. Una respuesta 401 elimina el token rechazado, sin borrar una sesión nueva creada mientras esa petición estaba en curso. Si todavía no existe un personaje para la cuenta, el frontend ofrece la creación del Custodio. El login no crea usuarios ni elige una criatura inicial automáticamente.

## Pruebas y auditoría

Desde `backend/`:

```powershell
npm test
npm run test:integracion
npm audit --audit-level=high
```

- `npm test`: 32 pruebas unitarias de reglas (combate, técnicas especiales, logros, misiones, captura, progreso), infraestructura y cliente de clima. No requiere PostgreSQL ni Docker. La prueba de integración aparece omitida deliberadamente en este comando.
- `npm run test:integracion`: crea su propio PostgreSQL 16 temporal en Docker, ejecuta 15 escenarios de integración y elimina únicamente ese contenedor al terminar. No utiliza las credenciales del proyecto ni modifica `pgdata`.
- La integración comprueba migraciones y semillas idempotentes, reversión, sesiones, filtros, personaje, ubicación, exploración, turnos simultáneos, capturas, equipo, objetos clave, curación, derrota, rangos y los siete fragmentos de lore. Provoca fallos de persistencia para verificar rollback; los errores 500 que aparecen en esos casos son intencionales.
- Se comprobó también la consulta real a Open-Meteo y la construcción y el arranque del contenedor del backend.
- El login y Zona se comprobaron en Chrome con una API y PostgreSQL aislados: acceso válido, JWT persistente al recargar, credenciales incorrectas, errores de conexión, token vencido y cuenta sin personaje. La prueba del frontend no agregó usuarios a la base del proyecto.

La auditoría final no reporta vulnerabilidades altas ni críticas. Reporta cuatro moderadas en las cadenas `nodemon`/`minimatch` y `sequelize`/`uuid`. No se aplicaron las reversiones de versión mayor sugeridas por `npm audit fix --force`.

La configuración Docker suministrada es de desarrollo. La documentación ejecutable de la API está disponible tanto en `/api/docs` (OpenAPI `3.0.3` en `/api/docs/openapi.json`) como en la colección de Postman. El despliegue de producción sigue pendiente.

## Escenas 2D interactivas

La vista `/zona` usa Phaser para las zonas ilustradas de Vaelthyra. Mueve al Custodio con las flechas o `WASD`, o toca el mapa para caminar hacia un punto. En **Aldea Lumyr** puedes acercarte a los edificios para entrar al **Santuario Rúnico** (`/santuario`), visitar el **Mercado de Runas** con Bram (`/tienda`), aceptar encargos en el **Gremio de la Orden** (`/gremio`) o viajar hacia el sendero. Al viajar entre zonas apareces por el camino de entrada correspondiente, con pantalla de carga de lore y un **letrero 2D interactivo** en cada zona que muestra tarjetas con su historia. El minimapa se puede ampliar a un **Mapa del Mundo** interactivo con las 10 zonas, zoom y arrastre. El HUD muestra el clima actual y un indicador en el menú cuando hay misiones o logros listos para cobrar; al encontrar una criatura salvaje en la hierba entras al combate con transición cinemática.

El equipo, inventario, gremio, logros, ajustes y demás opciones se abren desde `☰ Menú` sobre el mapa. Los encuentros muestran animación de entrada al Coliseo, las criaturas, el turno, daño/curación flotante, técnica elemental especial (turnos pares), relevo de criaturas, animación de captura con Sello Rúnico, el **Oráculo de Lumyr** (desactivable en `/ajustes`) y las acciones resueltas por el servidor. Las imágenes están en `frontend/public/imagenes/`.

Desde `frontend/`, ejecuta `npm test` (33 pruebas de mapas, mundo, puntos de entrada, lore de zonas, hierba, movimiento, feedback de combate y Oráculo), `npm run lint` y `npm run build` para comprobar el código y la compilación. El frontend verifica sus dependencias al arrancar en Docker. Después de cambiar `package.json` o el archivo de bloqueo, ejecuta `docker compose up -d --build frontend`.
