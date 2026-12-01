import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

export const ZonaObjeto = sequelize.define("zona_objetos", {
    zonaId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    objetoId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    peso: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } }
})
