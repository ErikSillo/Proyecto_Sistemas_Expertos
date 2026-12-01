import { Especie } from '../models/index.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export function listar({ elemento, rareza, inicial }) {
    return Especie.findAll({
        where: { ...(elemento ? { elemento } : {}), ...(rareza ? { rareza } : {}), ...(inicial === undefined ? {} : { esInicial: inicial }) },
        order: [['id', 'ASC']]
    })
}

export async function obtener(codigo) {
    const especie = await Especie.findOne({ where: { codigo } })
    if (!especie) throw new ErrorAplicacion('NO_ENCONTRADO', 'Especie no encontrada')
    return especie
}
