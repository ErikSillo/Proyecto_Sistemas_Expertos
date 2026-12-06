import { Zona, Objeto, Encuentro, ConexionZona, ZonaDesbloqueada } from '../models/index.js'
import { conPersonaje, obtenerPersonaje, sinEncuentro, puedeExplorar } from './contexto.services.js'
import { cumpleRequisito } from './reglas/progreso.reglas.js'
import { estadoProgreso, evaluarFragmentos } from './progreso.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

const requisito = [{ model: Objeto, as: 'requisitoObjeto' }]

export async function listarZonas(usuarioId) {
    const personaje = await obtenerPersonaje(usuarioId)
    const estado = await estadoProgreso(personaje)
    const [zonas, conexiones] = await Promise.all([
        Zona.findAll({ include: requisito, order: [['id', 'ASC']] }),
        ConexionZona.findAll({ attributes: ['origenId', 'destinoId'], raw: true })
    ])
    const codigos = new Map(zonas.map(zona => [zona.id, zona.codigo]))
    return {
        filas: zonas.map(zona => ({ zona, ...cumpleRequisito(zona, estado) })),
        caminos: conexiones.map(({ origenId, destinoId }) => [codigos.get(origenId), codigos.get(destinoId)])
    }
}

export async function contextoUbicacion(personaje, transaction) {
    const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
    const destinos = await zona.getDestinos({ include: requisito, joinTableAttributes: [], order: [['id', 'ASC']], transaction })
    const estado = await estadoProgreso(personaje, transaction)
    const activo = await Encuentro.findOne({ where: { personajeId: personaje.id, estado: 'ACTIVO' }, transaction })
    return {
        zona, destinos: destinos.map((destino) => ({ zona: destino, ...cumpleRequisito(destino, estado) })),
        encuentroActivoId: activo?.id ?? null,
        acciones: {
            explorar: zona.explorable && !activo && await puedeExplorar(personaje, transaction),
            curar: zona.tieneCuracion && !activo,
            comprar: zona.tieneTienda && !activo,
            guardar: zona.esSantuario
        }
    }
}

export async function obtenerUbicacion(usuarioId) {
    return contextoUbicacion(await obtenerPersonaje(usuarioId))
}

export function viajar(usuarioId, codigo) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        await sinEncuentro(personaje, transaction)
        const destino = await Zona.findOne({ where: { codigo }, include: requisito, transaction })
        const conexion = destino && await ConexionZona.findOne({ where: { origenId: personaje.zonaActualId, destinoId: destino.id }, transaction })
        if (!conexion) throw new ErrorAplicacion('REGLA', 'El destino no está conectado con tu zona actual')
        const resultado = cumpleRequisito(destino, await estadoProgreso(personaje, transaction))
        if (!resultado.cumple) throw new ErrorAplicacion('REGLA', resultado.motivo)
        personaje.zonaActualId = destino.id
        await personaje.save({ transaction })
        if (destino.requisitoTipo !== 'NINGUNO') {
            const [, creado] = await ZonaDesbloqueada.findOrCreate({ where: { personajeId: personaje.id, zonaId: destino.id }, transaction })
            if (creado) await registrar(personaje, 'ZONA_DESBLOQUEADA', `Desbloqueas ${destino.nombre}`, transaction)
        }
        await evaluarFragmentos(personaje, 'ZONA', transaction)
        return { ubicacion: await contextoUbicacion(personaje, transaction), eventos: [`Viajas a ${destino.nombre}.`] }
    })
}

export function guardar(usuarioId) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
        if (!zona.esSantuario) throw new ErrorAplicacion('REGLA', 'Debes estar en un Santuario Rúnico')
        personaje.puntoReaparicionId = zona.id
        await personaje.save({ transaction })
        await registrar(personaje, 'GUARDADO', `Fijas tu reaparición en ${zona.nombre}`, transaction)
        const { obtener } = await import('./personajes.services.js')
        return { personaje: await obtener(usuarioId, transaction), eventos: [`Punto de reaparición fijado en ${zona.nombre}.`] }
    })
}
