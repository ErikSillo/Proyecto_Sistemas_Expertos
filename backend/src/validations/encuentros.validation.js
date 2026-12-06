import { z } from 'zod'
import { codigo } from './comunes.validation.js'

export const accionTurno = z.object({ turno: z.number().int().positive().max(Number.MAX_SAFE_INTEGER) }).strict()
export const accionObjeto = accionTurno.extend({ objeto: codigo }).strict()
export const elegirCriatura = accionTurno.extend({ criaturaId: z.number().int().positive().safe() }).strict()
