import 'dotenv/config'
import { z } from 'zod'

const esquemaEntorno = z.object({
    DATABASE_URL: z.string().url().refine(
        (valor) => /^postgres(?:ql)?:\/\//.test(valor),
        'Debe ser una URL de PostgreSQL'
    ),
    JWT_SECRET: z.string().refine(
        (valor) => valor.trim().length >= 32,
        'Debe tener al menos 32 caracteres'
    ),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    JWT_EXPIRA: z.string().trim().regex(/^[1-9]\d*(ms|s|m|h|d|w|y)$/i, 'Usa una duración como 30m o 2h').default('2h'),
    LOG_NIVEL: z.enum(['DEBUG', 'INFO', 'WARN', 'ERROR']).default('INFO'),
    CORS_ORIGEN: z.string().url().default('http://localhost:5173'),
    CLIMA_LATITUD: z.coerce.number().min(-90).max(90).default(14.0723),
    CLIMA_LONGITUD: z.coerce.number().min(-180).max(180).default(-87.1921)
})

export function validarEntorno(variables) {
    const resultado = esquemaEntorno.safeParse(variables)
    if (!resultado.success) {
        const campos = [...new Set(resultado.error.issues.map((error) => error.path.join('.')))]
        throw new Error(`Configuración inválida. Revisa las variables: ${campos.join(', ')}`)
    }
    return Object.freeze(resultado.data)
}

export const entorno = validarEntorno(process.env)
