import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Encuentro = sequelize.define("encuentros", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    personajeId: { type: DataTypes.INTEGER, allowNull: false },
    zonaId: { type: DataTypes.INTEGER, allowNull: false },
    especieId: { type: DataTypes.INTEGER, allowNull: false },
    criaturaElegidaId: { type: DataTypes.INTEGER },
    nivel: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    hpMax: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    hpActual: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } },
    ataque: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    defensa: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    estado: { type: DataTypes.STRING(12), allowNull: false, defaultValue: 'ACTIVO', validate: { isIn: [["ACTIVO", "VICTORIA", "DERROTA", "CAPTURADA", "HUIDA"]] } },
    turno: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, validate: { min: 1 } },
    creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    finalizadoEn: { type: DataTypes.DATE }
})
