import BarraProgreso from './BarraProgreso.jsx'
import EstadisticasCriatura from './EstadisticasCriatura.jsx'
import { spritesCombate } from '../juego/spritesCombate.js'
import './Coliseo.css'

function Combatiente({ criatura, propio, efectos = [], turno }) {
  const lado = propio ? 'propio' : 'rival'
  const especie = criatura?.especie
  const sprite = especie?.rareza !== 'LEGENDARIO' && spritesCombate[especie?.codigo]

  return <article className={`arena__combatiente arena__combatiente--${lado}`}>
    <div className="combate__datos">
      <strong>{criatura?.nombre ?? especie?.nombre ?? 'Sin criatura activa'}</strong>
      {criatura && <>
        <span>Nivel {criatura.nivel}</span>
        <BarraProgreso etiqueta="HP" valor={criatura.hpActual} maximo={criatura.hpMax} />
        <EstadisticasCriatura ataque={criatura.ataque} defensa={criatura.defensa} />
      </>}
    </div>
    {criatura && <div key={turno} className="arena__movimiento">
      <div className={`arena__reaccion ${efectos.map(efecto => `arena__reaccion--${efecto}`).join(' ')}`}>
        {sprite
          ? <div className="arena__figura" style={{ backgroundImage: sprite.imagen, backgroundPosition: sprite.posicion, '--orientacion': sprite.orientacion * (propio ? 1 : -1) }} aria-hidden="true" />
          : <span className="arena__figura arena__silueta" aria-hidden="true" />}
      </div>
    </div>}
  </article>
}

export default function Coliseo({ encuentro, especieActiva, animacion }) {
  const activa = encuentro.criaturaActiva
  return <section className="arena" aria-label="Coliseo de Vaelthyra">
    <Combatiente propio criatura={activa && { ...activa, especie: especieActiva }} efectos={animacion?.propio} turno={animacion?.turno} />
    <Combatiente criatura={encuentro.salvaje} efectos={animacion?.rival} turno={animacion?.turno} />
    {animacion && <div key={animacion.turno} className="arena__proyectiles" aria-hidden="true">
      {animacion.ataque && <i className="arena__proyectil" data-elemento={activa?.elemento ?? especieActiva?.elemento} />}
      {animacion.respuesta && <i className="arena__proyectil arena__proyectil--rival" data-elemento={encuentro.salvaje.especie.elemento} />}
    </div>}
  </section>
}
