import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ZonaDesbloqueada = sequelize.define("zonas_desbloqueadas", {
    personajeId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    zonaId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    desbloqueadaEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
