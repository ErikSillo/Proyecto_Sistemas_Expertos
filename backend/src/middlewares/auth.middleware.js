import jwt from 'jsonwebtoken'
import { entorno } from '../config/entorno.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export function autenticar(req, res, next) {
    const coincidencia = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')
    try {
        if (!coincidencia) throw new Error('Token ausente')
        const payload = jwt.verify(coincidencia[1], entorno.JWT_SECRET, { algorithms: ['HS256'] })
        const id = Number(payload.sub)
        if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Identidad inválida')
        req.usuario = { id }
        next()
    } catch {
        next(new ErrorAplicacion('NO_AUTENTICADO', 'Autenticación requerida o token inválido'))
    }
}
