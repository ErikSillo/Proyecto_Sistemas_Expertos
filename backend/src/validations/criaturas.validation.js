import { z } from 'zod'
import { codigo, nombre } from './comunes.validation.js'

export const filtroCriaturas = z.object({ ubicacion: z.enum(['EQUIPO', 'DEPOSITO']).optional() }).strict()
export const actualizarCriatura = z.object({
    apodo: nombre.optional(), ubicacion: z.enum(['EQUIPO', 'DEPOSITO']).optional(),
    posicion: z.number().int().min(1).max(6).optional()
}).strict().refine((datos) => Object.keys(datos).length > 0, 'Envía al menos un campo para actualizar')
export const usarObjeto = z.object({ objeto: codigo }).strict()
