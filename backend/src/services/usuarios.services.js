import bcrypt from 'bcrypt'
import { UniqueConstraintError } from 'sequelize'
import { Usuario } from '../models/index.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { logger } from '../utils/logger.js'

export async function registrar({ email, password }) {
    const passwordHash = await bcrypt.hash(password, 10)
    try {
        const usuario = await Usuario.create({ email, passwordHash })
        logger.info('Usuario registrado', { id: usuario.id })
        return usuario
    } catch (error) {
        if (error instanceof UniqueConstraintError) throw new ErrorAplicacion('CONFLICTO', 'El correo ya está registrado')
        throw error
    }
}
