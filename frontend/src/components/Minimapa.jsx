import { useEffect, useId, useRef, useState } from 'react'
import { api } from '../services/juego.services.js'
import { obtenerLoreZona } from '../juego/loreZonas.js'
import { MAPAS_GRAFICOS } from '../juego/puntosMapa.js'
import { CONEXIONES_MUNDO, DIMENSIONES_MUNDO, limitarZoom, NODOS_MUNDO } from '../juego/mapaMundo.js'
import './Minimapa.css'

const posicion = ({ x, y }) => ({ left: `${x / 9.6}%`, top: `${y / 6.4}%` })
const posicionMundo = ({ x, y }) => ({
  left: `${(x / DIMENSIONES_MUNDO.ancho) * 100}%`,
  top: `${(y / DIMENSIONES_MUNDO.alto) * 100}%`,
})

export default function Minimapa({ zona, mapa, puntos = mapa?.puntos ?? [], destinos, vista, cursor, obtenerPosicion, alCambiarAmpliado }) {
  const id = useId()
  const [abierto, setAbierto] = useState(() => !window.matchMedia('(max-width: 700px)').matches)
  const [ampliado, setAmpliado] = useState(false)
  const [vistaModal, setVistaModal] = useState('mundo')
  const [zonasMundo, setZonasMundo] = useState([])
  const [zonaSeleccionada, setZonaSeleccionada] = useState(zona.codigo)
  const [posicionAmpliada, setPosicionAmpliada] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 })
  const [arrastrando, setArrastrando] = useState(false)
  const arrastreRef = useRef(null)

  const salidas = puntos.flatMap(punto => {
    const destino = destinos.find(d => d.codigo === punto.destino)
    return destino ? [{ punto, destino }] : []
  })
  const servicios = puntos.filter(punto => !punto.destino)

  const reiniciarVista = () => {
    setZoom(1)
    setDesplazamiento({ x: 0, y: 0 })
  }

  const cambiarAmpliado = (valor) => {
    if (valor) {
      const pos = obtenerPosicion?.()
      setPosicionAmpliada(pos ?? (mapa?.inicio ? { x: mapa.inicio[0], y: mapa.inicio[1] } : null))
      setZonaSeleccionada(zona.codigo)
      setVistaModal('mundo')
      reiniciarVista()
    }
    setAmpliado(valor)
    alCambiarAmpliado?.(valor)
  }

  useEffect(() => {
    if (!ampliado) return
    let vigente = true
    api.zonas()
      .then((res) => { if (vigente && res?.zonas) setZonasMundo(res.zonas) })
      .catch(() => {})
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape') {
        setAmpliado(false)
        alCambiarAmpliado?.(false)
      }
    }
    window.addEventListener('keydown', manejarTecla)
    return () => {
      vigente = false
      window.removeEventListener('keydown', manejarTecla)
    }
  }, [ampliado, alCambiarAmpliado])

  const manejarRueda = (evento) => {
    evento.preventDefault()
    const paso = evento.deltaY < 0 ? 0.2 : -0.2
    setZoom((z) => limitarZoom(z + paso))
  }

  const iniciarArrastre = (evento) => {
    if (evento.target.closest('button')) return
    arrastreRef.current = {
      id: evento.pointerId,
      inicioX: evento.clientX - desplazamiento.x,
      inicioY: evento.clientY - desplazamiento.y,
    }
    setArrastrando(true)
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
  }

  const moverArrastre = (evento) => {
    if (!arrastreRef.current || arrastreRef.current.id !== evento.pointerId) return
    setDesplazamiento({
      x: evento.clientX - arrastreRef.current.inicioX,
      y: evento.clientY - arrastreRef.current.inicioY,
    })
  }

  const terminarArrastre = (evento) => {
    if (arrastreRef.current?.id === evento.pointerId) {
      arrastreRef.current = null
      setArrastrando(false)
    }
  }

  const infoPorCodigo = new Map(zonasMundo.map((z) => [z.codigo, z]))
  const esDesbloqueada = (codigo) => {
    if (codigo === zona.codigo) return true
    if (infoPorCodigo.has(codigo)) return Boolean(infoPorCodigo.get(codigo).desbloqueada)
    return destinos.some((d) => d.codigo === codigo && d.accesible)
  }

  const infoSeleccionada = infoPorCodigo.get(zonaSeleccionada)
  const loreSeleccionada = obtenerLoreZona(zonaSeleccionada, infoSeleccionada?.nombre || zonaSeleccionada)
  const conectadaActual = destinos.find((d) => d.codigo === zonaSeleccionada)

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
            aria-label="Abrir mapa completo de Vaelthyra"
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
            ⤢ Mapa del mundo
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
              <p className="eyebrow">{vistaModal === 'mundo' ? 'ATLAS DE VAELTHYRA · TODAS LAS ZONAS' : 'PLANO DETALLADO DE LA ZONA'}</p>
              <h2 id="mapa-completo-titulo">{vistaModal === 'mundo' ? 'Mapa del mundo' : zona.nombre}</h2>
            </div>
            <div className="minimapa-completo__acciones-top">
              <div className="minimapa-completo__tabs" role="tablist" aria-label="Modo de mapa">
                <button
                  type="button"
                  role="tab"
                  aria-selected={vistaModal === 'mundo'}
                  className={`boton${vistaModal === 'mundo' ? ' boton--primario' : ''}`}
                  onClick={() => { setVistaModal('mundo'); reiniciarVista() }}
                >
                  Mundo (10 zonas)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={vistaModal === 'zona'}
                  className={`boton${vistaModal === 'zona' ? ' boton--primario' : ''}`}
                  onClick={() => { setVistaModal('zona'); reiniciarVista() }}
                >
                  Zona actual
                </button>
              </div>
              <button type="button" className="boton" onClick={() => cambiarAmpliado(false)}>
                ✕ Cerrar
              </button>
            </div>
          </header>

          <div className="minimapa-completo__controles">
            <div className="minimapa-completo__zoom">
              <button type="button" className="boton" aria-label="Alejar mapa" onClick={() => setZoom((z) => limitarZoom(z - 0.25))}>−</button>
              <span>{Math.round(zoom * 100)}%</span>
              <button type="button" className="boton" aria-label="Acercar mapa" onClick={() => setZoom((z) => limitarZoom(z + 0.25))}>+</button>
              <button type="button" className="boton" onClick={reiniciarVista}>Centrar</button>
            </div>
            <small>Usa la rueda del ratón o los botones para hacer zoom y arrastra para moverte.</small>
          </div>

          <div
            className={`minimapa-completo__lienzo${arrastrando ? ' minimapa-completo__lienzo--arrastrando' : ''}`}
            onWheel={manejarRueda}
            onPointerDown={iniciarArrastre}
            onPointerMove={moverArrastre}
            onPointerUp={terminarArrastre}
            onPointerCancel={terminarArrastre}
          >
            <div
              className="minimapa-completo__transform"
              style={{ transform: `translate(${desplazamiento.x}px, ${desplazamiento.y}px) scale(${zoom})` }}
            >
              {vistaModal === 'mundo' ? (
                <div className="mapa-mundo">
                  <svg className="mapa-mundo__caminos" viewBox={`0 0 ${DIMENSIONES_MUNDO.ancho} ${DIMENSIONES_MUNDO.alto}`} preserveAspectRatio="none" aria-hidden="true">
                    {CONEXIONES_MUNDO.map(([origen, destino]) => {
                      const a = NODOS_MUNDO[origen]
                      const b = NODOS_MUNDO[destino]
                      const activa = esDesbloqueada(origen) && esDesbloqueada(destino)
                      return (
                        <line
                          key={`${origen}-${destino}`}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          className={`mapa-mundo__camino${activa ? ' mapa-mundo__camino--activa' : ''}`}
                        />
                      )
                    })}
                  </svg>
                  {Object.entries(NODOS_MUNDO).map(([codigo, coord]) => {
                    const actual = codigo === zona.codigo
                    const desbloqueada = esDesbloqueada(codigo)
                    const seleccionada = codigo === zonaSeleccionada
                    const lore = obtenerLoreZona(codigo, infoPorCodigo.get(codigo)?.nombre || codigo)
                    const mapaNodo = MAPAS_GRAFICOS[codigo]
                    return (
                      <button
                        key={codigo}
                        type="button"
                        style={posicionMundo(coord)}
                        onClick={() => setZonaSeleccionada(codigo)}
                        className={[
                          'mapa-mundo__nodo',
                          actual && 'mapa-mundo__nodo--actual',
                          !desbloqueada && 'mapa-mundo__nodo--bloqueada',
                          seleccionada && 'mapa-mundo__nodo--seleccionada',
                        ].filter(Boolean).join(' ')}
                      >
                        {mapaNodo && <img src={`/imagenes/escenarios/${mapaNodo.imagen}`} alt="" loading="lazy" />}
                        <span className="mapa-mundo__etiqueta">
                          {!desbloqueada && '🔒 '}{lore.nombre}
                        </span>
                        {actual && <em className="mapa-mundo__aqui">Estás aquí</em>}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="minimapa-completo__zona-capa">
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
              )}
            </div>
          </div>

          {vistaModal === 'mundo' ? (
            <footer className="mapa-mundo__detalle">
              <div>
                <strong>{loreSeleccionada.nombre}</strong>
                <span> · {loreSeleccionada.subtitulo}</span>
                {zonaSeleccionada === zona.codigo
                  ? <span className="mapa-mundo__estado"> (Tu ubicación actual)</span>
                  : conectadaActual
                    ? <span className="mapa-mundo__estado"> · Conectada desde aquí {conectadaActual.accesible ? '(accesible)' : `(${conectadaActual.motivo || 'bloqueada'})`}</span>
                    : <span className="mapa-mundo__estado"> · {esDesbloqueada(zonaSeleccionada) ? 'Desbloqueada' : 'Bloqueada'}</span>}
                <p>{loreSeleccionada.texto}</p>
              </div>
            </footer>
          ) : (
            <footer className="minimapa-completo__leyenda">
              <span><i className="leyenda-punto leyenda-punto--jugador" /> Tu posición</span>
              <span><i className="leyenda-punto leyenda-punto--salida" /> Camino disponible</span>
              <span><i className="leyenda-punto leyenda-punto--bloqueada" /> Camino bloqueado</span>
              <span><i className="leyenda-punto leyenda-punto--servicio" /> Servicio / Letrero</span>
            </footer>
          )}
        </section>
      </div>
    )}
  </>
}
