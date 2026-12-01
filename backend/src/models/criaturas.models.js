import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Criatura = sequelize.define("criaturas", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    personajeId: { type: DataTypes.INTEGER, allowNull: false },
    especieId: { type: DataTypes.INTEGER, allowNull: false },
    apodo: { type: DataTypes.STRING(40) },
    nivel: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    experiencia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    hpMax: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    hpActual: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    ataque: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    defensa: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    ubicacion: { type: DataTypes.STRING(10), allowNull: false, validate: { isIn: [["EQUIPO", "DEPOSITO"]] } },
    posicion: { type: DataTypes.INTEGER, validate: { min: 1, max: 6 } },
    capturadaEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
})
