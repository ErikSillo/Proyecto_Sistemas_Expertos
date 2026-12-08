import { Router } from 'express'
import { especificacionOpenApi } from '../docs/openapi.js'

const router = Router()

router.get('/openapi.json', (req, res) => {
    res.json(especificacionOpenApi)
})

router.get('/', (req, res) => {
    const filas = Object.entries(especificacionOpenApi.paths).flatMap(([path, metodos]) =>
        Object.entries(metodos).map(([metodo, info]) => ({
            metodo: metodo.toUpperCase(),
            path: `/api/v1${path}`,
            tag: info.tags?.[0] ?? 'General',
            summary: info.summary ?? '',
            auth: info.security ? 'JWT' : 'Pública',
        }))
    )

    const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${especificacionOpenApi.info.title} · Docs</title>
<style>
  body{font-family:system-ui,sans-serif;background:#09111e;color:#eef4ff;margin:0;padding:2rem;line-height:1.5}
  main{max-width:980px;margin:auto}
  h1{margin:0 0 .35rem;font-size:1.85rem}
  p{color:#b6c7df}
  a{color:#8bbaff}
  table{width:100%;border-collapse:collapse;margin-top:1.5rem;background:#101c30;border-radius:10px;overflow:hidden}
  th,td{padding:.75rem .9rem;text-align:left;border-bottom:1px solid #253856}
  th{font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;color:#9fc5ff;background:#0c1627}
  .metodo{font-weight:700;font-family:monospace;padding:.2rem .45rem;border-radius:5px;background:#1c3153}
</style>
</head>
<body>
<main>
  <h1>${especificacionOpenApi.info.title}</h1>
  <p>${especificacionOpenApi.info.description} · Versión ${especificacionOpenApi.info.version} · <a href="/api/docs/openapi.json">Descargar openapi.json</a></p>
  <table>
    <thead><tr><th>Método</th><th>Ruta</th><th>Módulo</th><th>Descripción</th><th>Auth</th></tr></thead>
    <tbody>
      ${filas.map((f) => `<tr><td><span class="metodo">${f.metodo}</span></td><td><code>${f.path}</code></td><td>${f.tag}</td><td>${f.summary}</td><td>${f.auth}</td></tr>`).join('')}
    </tbody>
  </table>
</main>
</body>
</html>`
    res.type('html').send(html)
})

export default router
