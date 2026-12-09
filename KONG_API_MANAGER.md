# API Manager con Kong Gateway (Vaelthyra)

Se integró **Kong Gateway 3.8** en modo declarativo (**DB-less**, sin base de datos adicional) en la rama `dev` como capa de gestión y seguridad frente a la API de Express.

## Arquitectura

```text
Navegador (localhost:5173)
   └─► Frontend Vite (/api proxy -> http://kong:8000)
          └─► Kong Gateway (kong:8000) [Rate Limiting, CORS, X-Request-Id]
                 └─► Backend Express (backend:3000, aislado en red interna)
                        └─► PostgreSQL (db:5432)
```

- **Aislamiento del backend:** en `docker-compose.yml` el servicio `backend` pasó de `ports: ["3000:3000"]` a `expose: ["3000"]`, por lo que ya no es accesible directamente desde el host (`localhost:3000`); todo el tráfico entra por Kong (`localhost:8000`) o a través del proxy de Vite (`localhost:5173/api`).
- **Sin cambios en código de aplicación:** al usar `VITE_API_TARGET=http://kong:8000`, ni el frontend ni el backend requirieron modificaciones en su código fuente.

## Archivos creados y modificados

| Archivo | Propósito |
| --- | --- |
| `kong/kong.yml` | Configuración declarativa de Kong (`_format_version: "3.0"`): define el servicio `vaelthyra-api` (`http://backend:3000`), sus rutas y sus plugins. |
| `docker-compose.yml` | Agrega el servicio `kong` (`kong:3.8`) en puertos `8000` (proxy) y `8001` (Admin API), aísla `backend` en la red interna y apunta `frontend` a `http://kong:8000` con `depends_on: kong (service_healthy)`. |
| `KONG_API_MANAGER.md` | Documentación de la integración, políticas aplicadas y guía de verificación. |

## Rutas y políticas configuradas

En `kong/kong.yml` se definieron dos rutas con `strip_path: false` sobre el servicio `vaelthyra-api`:

1. **`ruta-api-general` (`/api`):** enruta todas las peticiones de la API, incluyendo `/api/salud`, `/api/v1/...` y `/api/docs`.
2. **`ruta-sesiones` (`/api/v1/sesiones`):** ruta específica para autenticación con límite más estricto contra intentos de fuerza bruta.

### Plugins activos

- **`rate-limiting` global (servicio `vaelthyra-api`):** máximo `120` peticiones por minuto (`policy: local`), devolviendo cabeceras `X-RateLimit-Limit-Minute` y `X-RateLimit-Remaining-Minute`.
- **`rate-limiting` en `/api/v1/sesiones` (`ruta-sesiones`):** máximo `20` peticiones por minuto (`policy: local`).
- **`correlation-id`:** genera un UUID por petición en el header `X-Request-Id` y lo devuelve al cliente (`echo_downstream: true`) para trazabilidad.
- **`cors`:** centraliza orígenes permitidos (`http://localhost:5173`), métodos (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`), cabeceras (`Accept`, `Authorization`, `Content-Type`) y credenciales (`true`).

## Comandos de uso y verificación

Levantar toda la pila:

```powershell
docker compose up -d
docker compose ps
```

Probar la API a través de Kong:

```powershell
curl.exe -i http://localhost:8000/api/salud
curl.exe -i http://localhost:8000/api/docs/openapi.json
```

Probar a través del proxy del frontend:

```powershell
curl.exe -i http://localhost:5173/api/salud
```

Inspeccionar la configuración activa en la Admin API de Kong:

```powershell
curl.exe http://localhost:8001/services
curl.exe http://localhost:8001/plugins
```

## Evidencia de pruebas ejecutadas

Verificación realizada tras levantar `docker compose up -d` con los 4 servicios activos (`db`, `backend`, `kong` healthy y `frontend`):

- `GET http://localhost:8000/api/salud` → `HTTP/1.1 200 OK` con cuerpo `{"ok":true,"db":true}` y cabeceras `Via: 1.1 kong/3.8.0`, `X-RateLimit-Limit-Minute: 120`, `X-RateLimit-Remaining-Minute: 119` y `X-Request-Id`.
- `GET http://localhost:8000/api/docs/openapi.json` → `HTTP 200`.
- `GET http://localhost:5173/api/salud` → `HTTP/1.1 200 OK` pasando por Kong (`via: 1.1 kong/3.8.0`, `x-ratelimit-limit-minute: 120`, `x-request-id`).
- `GET http://localhost:8001/services` y `GET http://localhost:8001/plugins` → listan el servicio `vaelthyra-api` y los 4 plugins habilitados (`cors`, `rate-limiting` 120/min, `rate-limiting` 20/min en `ruta-sesiones` y `correlation-id`).
- `GET http://localhost:3000/api/salud` → conexión rechazada (`curl` exit `7`), confirmando que el backend quedó aislado del host.
