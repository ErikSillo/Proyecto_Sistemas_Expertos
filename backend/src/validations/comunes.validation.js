import { z } from 'zod'

export const id = z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER)
export const codigo = z.string().regex(/^[A-Z_]{2,40}$/, 'Código de catálogo inválido')
export const nombre = z.string().trim().min(2).max(40)
    .regex(/^[a-záéíóúüñ0-9 '\-]+$/iu, 'Usa letras, números, espacios, guion o apóstrofo')
export const parametrosId = z.object({ id }).strict()
export const parametrosCodigo = z.object({ codigo }).strict()
export const elemento = z.enum(['ASCUA', 'RAIZ', 'CORRIENTE', 'VENDAVAL', 'VELO'])
export const rareza = z.enum(['COMUN', 'POCO_COMUN', 'RARO', 'MUY_RARO', 'LEGENDARIO'])
export const tipoObjeto = z.enum(['SELLO', 'CURACION', 'CLAVE'])
export const booleanoConsulta = z.enum(['true', 'false']).transform((valor) => valor === 'true')
export const vacio = z.object({}).strict().optional()
