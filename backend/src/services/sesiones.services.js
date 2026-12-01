import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { Usuario, Personaje } from '../models/index.js'
import { entorno } from '../config/entorno.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export async function iniciarSesion({ email, password }) {
    const usuario = await Usuario.findOne({ where: { email } })
    if (!usuario || !await bcrypt.compare(password, usuario.passwordHash)) {
        throw new ErrorAplicacion('NO_AUTENTICADO', 'Credenciales inválidas')
    }
    const token = jwt.sign({ sub: usuario.id }, entorno.JWT_SECRET, { algorithm: 'HS256', expiresIn: entorno.JWT_EXPIRA })
    const tienePersonaje = Boolean(await Personaje.findOne({ where: { usuarioId: usuario.id }, attributes: ['id'] }))
    return { token, usuario, tienePersonaje }
}
