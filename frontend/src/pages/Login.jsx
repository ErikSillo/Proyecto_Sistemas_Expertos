import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { iniciarSesion } from '../services/auth.services.js'
import { validarLogin } from '../validations/auth.validation.js'

export default function Login() {
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function manejarEnvio(evento) {
    evento.preventDefault() // evita que el formulario recargue la página
    if (enviando) return
    setError('')

    const errorValidacion = validarLogin(email.trim(), password)
    if (errorValidacion) {
      setError(errorValidacion)
      return
    }

    setEnviando(true)
    try {
      const sesion = await iniciarSesion({ email, password })
      navegar(sesion.tienePersonaje ? '/zona' : '/personaje/nuevo', { replace: true })
    } catch (errorSesion) {
      setError(errorSesion.message || 'No fue posible iniciar sesión. Intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="login">
      <h1 className="login__titulo">Iniciar sesión</h1>

      <form className="login__formulario" onSubmit={manejarEnvio} aria-busy={enviando} noValidate>
        <label htmlFor="email">Correo</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          disabled={enviando}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={enviando}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" className="login__boton" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      {error && <p className="login__error" role="alert">{error}</p>}
    <p>¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link></p></section>
  )
}
