import { ErrorApi, guardarToken, solicitar } from './api.services.js'

export async function iniciarSesion({ email, password }) {
  const datos = await solicitar('/sesiones', {
    metodo: 'POST',
    cuerpo: { email: email.trim().toLowerCase(), password },
  })

  if (typeof datos?.token !== 'string' || !datos.token.trim()) {
    throw new ErrorApi('El servidor no devolvió una sesión válida. Intenta de nuevo.', 'SESION_INVALIDA', 502)
  }

  guardarToken(datos.token)
  return datos
}
