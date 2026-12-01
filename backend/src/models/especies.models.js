import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Especie = sequelize.define("especies", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(60), allowNull: false },
    elemento: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [["ASCUA", "RAIZ", "CORRIENTE", "VENDAVAL", "VELO"]] } },
    rareza: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [["COMUN", "POCO_COMUN", "RARO", "MUY_RARO", "LEGENDARIO"]] } },
    nivelBase: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    hpBase: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    ataqueBase: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    defensaBase: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    esInicial: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
})
