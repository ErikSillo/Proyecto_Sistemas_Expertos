import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Historial = sequelize.define("historial", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    personajeId: { type: DataTypes.INTEGER, allowNull: false },
    tipo: { type: DataTypes.STRING(30), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false },
    datos: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
