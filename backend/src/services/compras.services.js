import { Zona, Objeto, Inventario } from '../models/index.js'
import { conPersonaje, agregarObjeto } from './contexto.services.js'
import { registrar } from './historial.services.js'
import { ErrorAplicacion } from '../utils/ErrorAplicacion.js'

export function comprar(usuarioId, { objeto: codigo, cantidad }) {
    return conPersonaje(usuarioId, async (personaje, transaction) => {
        const zona = await Zona.findByPk(personaje.zonaActualId, { transaction })
        if (!zona.tieneTienda) throw new ErrorAplicacion('REGLA', 'Esta zona no tiene tienda')
        const objeto = await Objeto.findOne({ where: { codigo }, transaction })
        if (!objeto?.precio) throw new ErrorAplicacion('REGLA', 'El objeto no está en venta')
        const existente = await Inventario.findOne({ where: { personajeId: personaje.id, objetoId: objeto.id }, transaction })
        if (objeto.tipo === 'CLAVE' && (cantidad !== 1 || existente?.cantidad > 0)) {
            throw new ErrorAplicacion('REGLA', 'Solo puedes tener una unidad de un objeto clave')
        }
        const costo = objeto.precio * cantidad
        if (personaje.esquirlas < costo) throw new ErrorAplicacion('REGLA', 'No tienes esquirlas suficientes')
        personaje.esquirlas -= costo
        await personaje.save({ transaction })
        await agregarObjeto(personaje, objeto.id, cantidad, transaction)
        await registrar(personaje, 'COMPRA', `Compras ${cantidad} de ${objeto.nombre}`, transaction)
        return { esquirlas: personaje.esquirlas, objeto, cantidad, eventos: [`Compras ${cantidad} de ${objeto.nombre}.`] }
    })
}
