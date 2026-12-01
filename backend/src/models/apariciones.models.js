import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Aparicion = sequelize.define("apariciones", {
    zonaId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    especieId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    peso: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } }
})
