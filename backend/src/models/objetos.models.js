import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const Objeto = sequelize.define("objetos", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    nombre: { type: DataTypes.STRING(80), allowNull: false },
    tipo: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [["SELLO", "CURACION", "CLAVE"]] } },
    valor: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    elemento: { type: DataTypes.STRING(20), validate: { isIn: [["ASCUA", "RAIZ", "CORRIENTE", "VENDAVAL"]] } },
    precio: { type: DataTypes.INTEGER },
    descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' }
})
