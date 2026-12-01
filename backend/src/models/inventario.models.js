import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Inventario = sequelize.define("inventario", {
    personajeId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    objetoId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    cantidad: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } }
})
