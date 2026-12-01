import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const FragmentoDesbloqueado = sequelize.define("fragmentos_desbloqueados", {
    personajeId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    fragmentoId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    desbloqueadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
