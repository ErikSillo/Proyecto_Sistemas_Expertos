import { useEffect, useState } from 'react'
import './GuiaInicio.css'

export const CLAVE_GUIA = 'vaelthyra.guiaVista'

const PASOS = [
  {
    etiqueta: '1 · MOVIMIENTO',
    titulo: 'Explora Vaelthyra en 2D',
    descripcion: 'Mueve a tu Custodio en Aldea Lumyr y el Sendero de los Susurros usando las flechas, las teclas WASD o tocando directamente sobre el mapa.',
  },
  {
    etiqueta: '2 · ALDEA LUMYR',
    titulo: 'Santuario y Mercado',
    descripcion: 'Acércate al Santuario para curar gratis a todo tu equipo y fijar tu punto de reaparición. En el Mercado de Runas puedes comprar Sellos Rúnicos y Esencias de Sanación.',
  },
  {
    etiqueta: '3 · EXPLORACIÓN Y CLIMA',
    titulo: 'Zonas conectadas y clima real',
    descripcion: 'Viaja por los senderos hacia otras zonas y explora para hallar objetos o criaturas salvajes. El clima real de tu región modifica qué especies aparecen.',
  },
  {
    etiqueta: '4 · COMBATE Y CAPTURA',
    titulo: 'Turnos, elementos y Sellos Rúnicos',
    descripcion: 'Elige tu criatura, aprovecha las ventajas elementales y defiende cuando convenga. Al dejar a una criatura salvaje en 0 HP podrás intentar capturarla con un Sello Rúnico.',
  },
]

export default function GuiaInicio({ abierta, alCerrar }) {
  const [paso, setPaso] = useState(0)

  useEffect(() => {
    if (!abierta) return
    const manejarTecla = (evento) => {
      if (evento.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [abierta, alCerrar])

  if (!abierta) return null

  const actual = PASOS[paso]
  const esUltimo = paso === PASOS.length - 1

  const cerrar = () => {
    setPaso(0)
    alCerrar()
  }

  return (
    <div className="guia-fondo" role="dialog" aria-modal="true" aria-labelledby="guia-titulo">
      <section className="guia-modal">
        <header className="guia-modal__cabecera">
          <span className="eyebrow">{actual.etiqueta}</span>
          <button type="button" className="boton guia-modal__saltar" onClick={cerrar}>
            Saltar
          </button>
        </header>
        <h2 id="guia-titulo">{actual.titulo}</h2>
        <p className="guia-modal__texto">{actual.descripcion}</p>
        <div className="guia-modal__indicadores" aria-hidden="true">
          {PASOS.map((item, indice) => (
            <span key={item.etiqueta} className={`guia-modal__punto${indice === paso ? ' guia-modal__punto--activo' : ''}`} />
          ))}
        </div>
        <footer className="guia-modal__pie">
          <button
            type="button"
            className="boton"
            disabled={paso === 0}
            onClick={() => setPaso((p) => Math.max(0, p - 1))}
          >
            Anterior
          </button>
          {esUltimo ? (
            <button type="button" className="boton boton--primario" onClick={cerrar}>
              ¡A jugar!
            </button>
          ) : (
            <button
              type="button"
              className="boton boton--primario"
              onClick={() => setPaso((p) => Math.min(PASOS.length - 1, p + 1))}
            >
              Siguiente
            </button>
          )}
        </footer>
      </section>
    </div>
  )
}
