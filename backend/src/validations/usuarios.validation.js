import { z } from 'zod'

export const credenciales = z.object({
    email: z.string().trim().toLowerCase().email('Correo inválido').max(120),
    password: z.string().min(8).max(72).refine(
        (valor) => Buffer.byteLength(valor, 'utf8') <= 72, 'La contraseña excede el límite de 72 bytes de bcrypt'
    )
}).strict()
