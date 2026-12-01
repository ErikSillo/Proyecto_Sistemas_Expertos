import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const FragmentoLore = sequelize.define("fragmentos_lore", {
    id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    orden: { type: DataTypes.INTEGER, allowNull: false },
    titulo: { type: DataTypes.STRING(100), allowNull: false },
    texto: { type: DataTypes.TEXT, allowNull: false },
    condicionTipo: { type: DataTypes.STRING(30), allowNull: false, validate: { isIn: [["INICIO", "PRIMERA_CAPTURA", "ZONA", "RANGO", "LEGENDARIOS", "ESPECIE"]] } },
    condicionValor: { type: DataTypes.STRING(40) }
})
