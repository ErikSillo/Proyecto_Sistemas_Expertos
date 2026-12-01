import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Zona = sequelize.define("zonas", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(80), allowNull: false },
    tipo: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [["PUEBLO", "ZONA"]] } },
    descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    explorable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    tieneCuracion: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    tieneTienda: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    esSantuario: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    probNada: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    probCriatura: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    probObjeto: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    requisitoTipo: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'NINGUNO', validate: { isIn: [["NINGUNO", "NIVEL", "ESPECIES_CAPTURADAS", "OBJETO", "LEGENDARIOS"]] } },
    requisitoValor: { type: DataTypes.INTEGER },
    requisitoObjetoId: { type: DataTypes.INTEGER }
})
