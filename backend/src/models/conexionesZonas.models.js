import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ConexionZona = sequelize.define("conexiones_zonas", {
    origenId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    destinoId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true }
})
