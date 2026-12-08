import { useEffect, useId, useState } from 'react'
import './Minimapa.css'

const posicion = ({ x, y }) => ({ left: `${x / 9.6}%`, top: `${y / 6.4}%` })

export default function Minimapa({ zona, mapa, puntos = mapa?.puntos ?? [], destinos, vista, cursor, obtenerPosicion, alCambiarAmpliado }) {
  const id = useId()
  const [abierto, setAbierto] = useState(() => !window.matchMedia('(max-width: 700px)').matches)
  const [ampliado, setAmpliado] = useState(false)
  const [posicionAmpliada, setPosicionAmpliada] = useState(null)

  const salidas = puntos.flatMap(punto => {
    const destino = destinos.find(d => d.codigo === punto.destino)
    return destino ? [{ punto, destino }] : []
  })
  const servicios = puntos.filter(punto => !punto.destino)

  const cambiarAmpliado = (valor) => {
    if (valor) {
      const pos = obtenerPosicion?.()
      setPosicionAmpliada(pos ?? (mapa?.inicio ? { x: mapa.inicio[0], y: mapa.inicio[1] } : null))
    }
    setAmpliado(valor)
    alCambiarAmpliado?.(valor)
  }

  useEffect(() => {
    if (!ampliado) return
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape') {
        setAmpliado(false)
        alCambiarAmpliado?.(false)
      }
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [ampliado, alCambiarAmpliado])

  return <>
    <aside className="minimapa" aria-label={`Minimapa de ${zona.nombre}`}>
      <button type="button" className="minimapa__boton" aria-expanded={abierto} aria-controls={id}
        onClick={() => setAbierto(valor => !valor)}>
        Minimapa <span aria-hidden="true">{abierto ? '−' : '+'}</span>
      </button>
      <div id={id} className="minimapa__plano" hidden={!abierto}>
        <p className="minimapa__zona">{zona.nombre}</p>
        {mapa ? <>
          <div
            className="minimapa__ventana minimapa__ventana--interactiva"
            role="button"
            tabIndex={0}
            aria-label={`Ampliar mapa completo de ${zona.nombre}`}
            onClick={() => cambiarAmpliado(true)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cambiarAmpliado(true) } }}
          >
            <div className="minimapa__escena" ref={vista}>
              <img src={`/imagenes/escenarios/${mapa.imagen}`} alt="" />
              {salidas.map(({ punto, destino }) => (
                <span key={destino.codigo} style={posicion(punto)} title={destino.nombre}
                  className={`minimapa__salida${destino.accesible ? '' : ' minimapa__salida--bloqueada'}`} />
              ))}
              <span className="minimapa__cursor" ref={cursor} title="Tu posición" />
            </div>
          </div>
          <button type="button" className="minimapa__ampliar" onClick={() => cambiarAmpliado(true)}>
            ⤢ Ver mapa completo
          </button>
        </> : <>
          <p>Estás aquí</p>
          {destinos.length > 0 && <ul aria-label="Caminos desde esta zona">
            {destinos.map(destino => <li key={destino.codigo}>
              {destino.nombre}{destino.accesible ? '' : ' · Bloqueada'}
            </li>)}
          </ul>}
        </>}
      </div>
    </aside>
    {ampliado && mapa && (
      <div className="minimapa-completo-fondo" role="dialog" aria-modal="true" aria-labelledby="mapa-completo-titulo">
        <section className="minimapa-completo">
          <header className="minimapa-completo__cabecera">
            <div>
              <p className="eyebrow">MAPA COMPLETO DE LA ZONA</p>
              <h2 id="mapa-completo-titulo">{zona.nombre}</h2>
            </div>
            <button type="button" className="boton" onClick={() => cambiarAmpliado(false)}>
              ✕ Cerrar
            </button>
          </header>
          <div className="minimapa-completo__lienzo">
            <img src={`/imagenes/escenarios/${mapa.imagen}`} alt={`Mapa completo de ${zona.nombre}`} />
            {salidas.map(({ punto, destino }) => (
              <span
                key={destino.codigo}
                style={posicion(punto)}
                className={`minimapa-completo__pin minimapa-completo__pin--salida${destino.accesible ? '' : ' minimapa-completo__pin--bloqueada'}`}
              >
                <small>{destino.nombre}{destino.accesible ? '' : ' (Bloq.)'}</small>
              </span>
            ))}
            {servicios.map((servicio) => (
              <span
                key={servicio.id}
                style={posicion(servicio)}
                className="minimapa-completo__pin minimapa-completo__pin--servicio"
              >
                <small>{servicio.nombre}</small>
              </span>
            ))}
            {posicionAmpliada && (
              <span style={posicion(posicionAmpliada)} className="minimapa-completo__pin minimapa-completo__pin--jugador">
                <small>Tú</small>
              </span>
            )}
          </div>
          <footer className="minimapa-completo__leyenda">
            <span><i className="leyenda-punto leyenda-punto--jugador" /> Tu posición</span>
            <span><i className="leyenda-punto leyenda-punto--salida" /> Camino disponible</span>
            <span><i className="leyenda-punto leyenda-punto--bloqueada" /> Camino bloqueado</span>
            <span><i className="leyenda-punto leyenda-punto--servicio" /> Servicio / Letrero</span>
          </footer>
        </section>
      </div>
    )}
  </>
}
