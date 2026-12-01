import { sequelize } from '../config/db.js'

export async function comprobarConexion() {
    await sequelize.query('SELECT 1')
}
