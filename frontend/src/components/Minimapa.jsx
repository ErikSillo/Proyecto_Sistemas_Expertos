import { useId, useState } from 'react'
import './Minimapa.css'

const posicion = ({ x, y }) => ({ left: `${x / 9.6}%`, top: `${y / 6.4}%` })

export default function Minimapa({ zona, mapa, destinos, vista, cursor }) {
  const id = useId()
  const [abierto, setAbierto] = useState(() => !window.matchMedia('(max-width: 700px)').matches)
  const salidas = mapa?.puntos.flatMap(punto => {
    const destino = destinos.find(d => d.codigo === punto.destino)
    return destino ? [{ punto, destino }] : []
  }) ?? []

  return <aside className="minimapa" aria-label={`Minimapa de ${zona.nombre}`}>
    <button type="button" className="minimapa__boton" aria-expanded={abierto} aria-controls={id}
      onClick={() => setAbierto(valor => !valor)}>
      Minimapa <span aria-hidden="true">{abierto ? '−' : '+'}</span>
    </button>
    <div id={id} className="minimapa__plano" hidden={!abierto}>
      <p className="minimapa__zona">{zona.nombre}</p>
      {mapa ? <div className="minimapa__ventana" role="img" aria-label={`Entorno del Custodio en ${zona.nombre}`}>
        <div className="minimapa__escena" ref={vista}>
          <img src={`/imagenes/escenarios/${mapa.imagen}`} alt="" />
          {salidas.map(({ punto, destino }) => (
            <span key={destino.codigo} style={posicion(punto)} title={destino.nombre}
              className={`minimapa__salida${destino.accesible ? '' : ' minimapa__salida--bloqueada'}`} />
          ))}
          <span className="minimapa__cursor" ref={cursor} title="Tu posición" />
        </div>
      </div> : <>
        <p>Estás aquí</p>
        {destinos.length > 0 && <ul aria-label="Caminos desde esta zona">
          {destinos.map(destino => <li key={destino.codigo}>
            {destino.nombre}{destino.accesible ? '' : ' · Bloqueada'}
          </li>)}
        </ul>}
      </>}
    </div>
  </aside>
}
