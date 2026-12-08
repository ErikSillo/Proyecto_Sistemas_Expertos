import { useEffect } from 'react'
import { obtenerTarjetasLoreZona } from '../juego/loreZonas.js'
import './LetreroLore.css'

export default function LetreroLore({ codigoZona, nombreZona, descripcionZona, abierto, alCerrar }) {
  useEffect(() => {
    if (!abierto) return
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [abierto, alCerrar])

  if (!abierto) return null

  const lore = obtenerTarjetasLoreZona(codigoZona, nombreZona, descripcionZona)
  const elemento = lore.elemento.toLowerCase()

  return (
    <div className="letrero-lore-fondo" role="dialog" aria-modal="true" aria-labelledby="letrero-lore-titulo">
      <section className={`letrero-lore letrero-lore--${elemento}`}>
        <header className="letrero-lore__cabecera">
          <div>
            <p className="eyebrow">{lore.subtitulo}</p>
            <h2 id="letrero-lore-titulo">Letrero de {lore.nombre}</h2>
          </div>
          <button type="button" className="boton" onClick={alCerrar}>
            ✕ Cerrar
          </button>
        </header>
        <div className="letrero-lore__tarjetas">
          {lore.tarjetas.map((t) => (
            <article className="letrero-lore__tarjeta" key={t.etiqueta}>
              <span className="letrero-lore__etiqueta">{t.etiqueta}</span>
              <h3>{t.titulo}</h3>
              <p>{t.texto}</p>
            </article>
          ))}
        </div>
        <footer className="letrero-lore__pie">
          <button type="button" className="boton boton--primario" onClick={alCerrar}>
            Cerrar letrero
          </button>
        </footer>
      </section>
    </div>
  )
}
