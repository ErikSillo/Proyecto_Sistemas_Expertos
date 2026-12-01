import { consultarClima } from '../integraciones/clima.cliente.js'
import { logger } from '../utils/logger.js'
import { elementosFavorecidos } from './reglas/exploracion.reglas.js'

export const DURACION_CACHE = 30 * 60 * 1000

export function crearServicioClima(cliente = consultarClima, reloj = Date.now) {
    let cache
    let vence = 0
    let pendiente
    return async () => {
        if (cache && reloj() < vence) return cache
        if (pendiente) return pendiente
        pendiente = (async () => {
            let clima
            try {
                clima = { ...await cliente(), fuente: 'open-meteo' }
            } catch (error) {
                logger.warn('Clima no disponible; se usa un clima neutro', { error })
                clima = { temperatura: null, precipitacion: 0, viento: 0, fuente: 'neutro' }
            }
            const elementos = elementosFavorecidos(clima)
            cache = Object.freeze({
                ...clima, elementoFavorecido: elementos[0],
                descripcion: clima.fuente === 'neutro'
                    ? 'El Velo está en calma; el servicio de clima no está disponible.'
                    : `El clima del Velo favorece: ${elementos.join(', ')}.`
            })
            vence = reloj() + DURACION_CACHE
            return cache
        })()
        try { return await pendiente } finally { pendiente = undefined }
    }
}

export const obtenerClima = crearServicioClima()
