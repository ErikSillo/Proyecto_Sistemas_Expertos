import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Usuario = sequelize.define("usuarios", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
    passwordHash: { type: DataTypes.STRING(100), allowNull: false },
    creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
