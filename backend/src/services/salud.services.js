import { comprobarConexion } from '../models/salud.models.js'
import { logger } from '../utils/logger.js'

export async function obtenerEstado() {
    try {
        await comprobarConexion()
        return { ok: true, db: true }
    } catch (error) {
        logger.error('No fue posible comprobar la base de datos', { error })
        return { ok: false, db: false }
    }
}
