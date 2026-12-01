import {
    sequelize, Usuario, Personaje, Especie, Zona, Criatura, Objeto,
    Inventario, FragmentoDesbloqueado, FragmentoLore
} from '../models/index.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'
import { calcularEstadisticas } from './reglas/estadisticas.reglas.js'
import { obtenerPersonaje } from './contexto.services.js'
import { registrar } from './historial.services.js'
import { evaluarFragmentos } from './progreso.services.js'
import { logger } from '../utils/logger.js'
import { Op } from 'sequelize'

export async function obtener(usuarioId, transaction) {
    const personaje = await Personaje.findOne({
        where: { usuarioId }, include: [{ model: Zona, as: 'zonaActual' }, { model: Zona, as: 'puntoReaparicion' }], transaction
    })
    if (!personaje) throw new ErrorAplicacion('NO_ENCONTRADO', 'Aún no has creado tu Custodio')
    return personaje
}

export function crear(usuarioId, { nombre, especieInicial }) {
    return sequelize.transaction(async (transaction) => {
        const usuario = await Usuario.findByPk(usuarioId, { transaction, lock: transaction.LOCK.UPDATE })
        if (!usuario) throw new ErrorAplicacion('NO_AUTENTICADO', 'El usuario ya no existe')
        if (await Personaje.findOne({ where: { usuarioId }, transaction })) {
            throw new ErrorAplicacion('CONFLICTO', 'Ya tienes un personaje')
        }
        const especie = await Especie.findOne({ where: { codigo: especieInicial, esInicial: true }, transaction })
        if (!especie) throw new ErrorAplicacion('REGLA', 'Debes elegir una especie inicial válida')
        const zona = await Zona.findOne({ where: { codigo: 'ALDEA_LUMYR' }, transaction })
        if (!zona) throw new Error('Faltan las semillas del mundo')
        const personaje = await Personaje.create({ usuarioId, nombre, zonaActualId: zona.id, puntoReaparicionId: zona.id }, { transaction })
        const estadisticas = calcularEstadisticas(especie, 5)
        await Criatura.create({
            personajeId: personaje.id, especieId: especie.id, nivel: 5,
            ...estadisticas, hpActual: estadisticas.hpMax, ubicacion: 'EQUIPO', posicion: 1
        }, { transaction })
        for (const [codigo, cantidad] of [['SELLO_RUNICO', 5], ['ESENCIA_SANACION', 3]]) {
            const objeto = await Objeto.findOne({ where: { codigo }, transaction })
            await Inventario.create({ personajeId: personaje.id, objetoId: objeto.id, cantidad }, { transaction })
        }
        await registrar(personaje, 'PERSONAJE_CREADO', `Comienza la aventura de ${nombre}`, transaction, { especie: especie.codigo })
        await evaluarFragmentos(personaje, 'INICIO', transaction)
        logger.info('Personaje creado', { id: personaje.id })
        return obtener(usuarioId, transaction)
    })
}

export async function inventario(usuarioId, { tipo }) {
    const personaje = await obtenerPersonaje(usuarioId)
    return Inventario.findAll({
        where: { personajeId: personaje.id, cantidad: { [Op.gt]: 0 } },
        include: [{ model: Objeto, as: 'objeto', ...(tipo ? { where: { tipo } } : {}) }],
        order: [['objetoId', 'ASC']]
    })
}

export async function fragmentos(usuarioId) {
    const personaje = await obtenerPersonaje(usuarioId)
    const desbloqueados = await FragmentoDesbloqueado.findAll({
        where: { personajeId: personaje.id }, include: [{ model: FragmentoLore, as: 'fragmento' }],
        order: [[{ model: FragmentoLore, as: 'fragmento' }, 'orden', 'ASC']]
    })
    return { fragmentos: desbloqueados, total: await FragmentoLore.count() }
}
