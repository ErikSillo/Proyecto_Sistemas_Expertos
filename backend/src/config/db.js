import { Sequelize } from 'sequelize'
import { entorno } from './entorno.js'
import { logger } from '../utils/logger.js'

export const sequelize = new Sequelize(entorno.DATABASE_URL, {
    dialect: 'postgres',
    logging: (sql) => logger.debug(sql.includes('password_hash') ? 'Consulta de usuarios: datos sensibles omitidos' : sql),
    pool: { max: 10, min: 0, idle: 10000 },
    define: { underscored: true, timestamps: false, freezeTableName: true }
})
