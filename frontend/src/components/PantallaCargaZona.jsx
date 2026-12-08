import { obtenerLoreZona } from '../juego/loreZonas.js'
import './PantallaCargaZona.css'

export default function PantallaCargaZona({ codigoZona, nombreZona, visible }) {
  if (!visible) return null

  const lore = obtenerLoreZona(codigoZona, nombreZona || 'Vaelthyra')
  const elemento = lore.elemento.toLowerCase()

  return (
    <div
      className={`carga-zona carga-zona--${elemento}`}
      role="status"
      aria-live="polite"
      aria-label={`Cargando ${lore.nombre}`}
    >
      <div className="carga-zona__tarjeta">
        <div className="carga-zona__runa" aria-hidden="true">✦</div>
        <p className="eyebrow">{lore.subtitulo}</p>
        <h1>{lore.nombre}</h1>
        <blockquote className="carga-zona__letrero">“{lore.texto}”</blockquote>
        <div className="carga-zona__barra" aria-hidden="true">
          <span />
        </div>
        <small className="carga-zona__estado">Preparando escenario…</small>
      </div>
    </div>
  )
}
