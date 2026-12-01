import { z } from 'zod'
import { codigo } from './comunes.validation.js'

export const compra = z.object({ objeto: codigo, cantidad: z.number().int().min(1).max(20) }).strict()
