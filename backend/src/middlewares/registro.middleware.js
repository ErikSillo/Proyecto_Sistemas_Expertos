import { performance } from 'node:perf_hooks'
import { logger } from '../utils/logger.js'

export function registro(req, res, next) {
    const inicio = performance.now()
    // Se omite la consulta de la URL y nunca se leen cuerpos ni encabezados.
    const ruta = req.originalUrl.split('?')[0]
    res.once('finish', () => {
        const duracion = (performance.now() - inicio).toFixed(1)
        const nivel = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'
        logger[nivel](`${req.method} ${ruta} → ${res.statusCode} (${duracion} ms)`)
    })
    next()
}
