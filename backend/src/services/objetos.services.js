import { Op } from 'sequelize'
import { Objeto } from '../models/index.js'

export function listar({ tipo, enVenta }) {
    return Objeto.findAll({
        where: { ...(tipo ? { tipo } : {}), ...(enVenta === undefined ? {} : { precio: enVenta ? { [Op.not]: null } : null }) },
        order: [['id', 'ASC']]
    })
}
