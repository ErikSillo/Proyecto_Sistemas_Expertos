import { z } from 'zod'
import { nombre, codigo, tipoObjeto, id } from './comunes.validation.js'

export const crearPersonaje = z.object({ nombre, especieInicial: codigo }).strict()
export const viajar = z.object({ zona: codigo }).strict()
export const filtroInventario = z.object({ tipo: tipoObjeto.optional() }).strict()
export const tiposHistorial = [
    'PERSONAJE_CREADO', 'EXPLORACION', 'OBJETO_ENCONTRADO', 'ENCUENTRO', 'VICTORIA', 'DERROTA',
    'CAPTURA', 'HUIDA', 'NIVEL_CRIATURA', 'NIVEL_CUSTODIO', 'RANGO', 'ZONA_DESBLOQUEADA',
    'CURACION', 'GUARDADO', 'COMPRA', 'LIBERACION', 'LORE', 'LOGRO', 'MISION_ACEPTADA', 'MISION_COMPLETADA'
]
export const parametroLogro = z.object({ codigo }).strict()
export const parametroMision = z.object({ codigo }).strict()
export const filtroHistorial = z.object({
    tipo: z.enum(tiposHistorial).optional(), pagina: id.default(1), limite: id.max(50).default(10)
}).strict()
