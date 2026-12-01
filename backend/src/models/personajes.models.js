import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Personaje = sequelize.define("personajes", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(40), allowNull: false },
    zonaActualId: { type: DataTypes.INTEGER, allowNull: false },
    puntoReaparicionId: { type: DataTypes.INTEGER, allowNull: false },
    esquirlas: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 200, validate: { min: 0 } },
    nivel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    experiencia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    vitalidad: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100, validate: { min: 0 } },
    vitalidadMax: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 100, validate: { min: 1 } },
    creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
