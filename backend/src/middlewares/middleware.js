import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { logger } from '../utils/logger.js'
import { respuestaError } from '../views/respuesta.vista.js'
import { UniqueConstraintError, ValidationError } from 'sequelize'

const estadosPorTipo = Object.freeze({
    VALIDACION: 400,
    NO_AUTENTICADO: 401,
    PROHIBIDO: 403,
    NO_ENCONTRADO: 404,
    CONFLICTO: 409,
    REGLA: 422
})

export function rutaNoEncontrada(req, res, next) {
    next(new ErrorAplicacion('NO_ENCONTRADO', 'Ruta no encontrada'))
}

export function manejarErrores(error, req, res, next) {
    if (res.headersSent) return next(error)

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json(respuestaError('El cuerpo JSON no es válido', 'VALIDACION'))
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json(respuestaError(
            'El cuerpo de la solicitud es demasiado grande', 'CUERPO_EXCESIVO'
        ))
    }

    if (error instanceof ErrorAplicacion && Object.hasOwn(estadosPorTipo, error.tipo)) {
        return res.status(estadosPorTipo[error.tipo]).json(respuestaError(
            error.message, error.tipo, error.tipo === 'VALIDACION' ? error.detalles : undefined
        ))
    }

    if (error instanceof UniqueConstraintError) {
        return res.status(409).json(respuestaError('La operación entra en conflicto con datos existentes', 'CONFLICTO'))
    }
    if (error instanceof ValidationError) {
        return res.status(400).json(respuestaError('Datos inválidos', 'VALIDACION'))
    }
    logger.error('Error interno del servidor', { error })
    res.status(500).json(respuestaError('Error interno del servidor', 'ERROR_INTERNO'))
}
