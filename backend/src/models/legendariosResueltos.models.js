import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const LegendarioResuelto = sequelize.define("legendarios_resueltos", {
    personajeId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    especieId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    resultado: { type: DataTypes.STRING(12), allowNull: false, validate: { isIn: [["CAPTURADO", "DERROTADO"]] } },
    resueltoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
