import BarraProgreso from './BarraProgreso.jsx'
import EstadisticasCriatura from './EstadisticasCriatura.jsx'
import { spritesCombate } from '../juego/spritesCombate.js'
import './Coliseo.css'

function Combatiente({ criatura, propio, efectos = [], turno, feedback }) {
  const lado = propio ? 'propio' : 'rival'
  const especie = criatura?.especie
  const sprite = especie?.rareza !== 'LEGENDARIO' && spritesCombate[especie?.codigo]
  const clasesFeedback = feedback ? [
    'arena__flotante',
    `arena__flotante--${feedback.variante}`,
    feedback.eficacia && `arena__flotante--${feedback.eficacia}`,
    feedback.retraso && 'arena__flotante--retraso',
  ].filter(Boolean).join(' ') : ''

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
      {feedback && <div className={clasesFeedback} aria-hidden="true">
        <span>{feedback.texto}</span>
        {feedback.eficacia && <span className="arena__eficacia">{feedback.eficacia === 'muy-eficaz' ? '¡Muy eficaz!' : 'Poco eficaz'}</span>}
      </div>}
    </div>}
  </article>
}

export default function Coliseo({ encuentro, especieActiva, animacion }) {
  const activa = encuentro.criaturaActiva
  return <section className="arena" aria-label="Coliseo de Vaelthyra">
    <Combatiente propio criatura={activa && { ...activa, especie: especieActiva }} efectos={animacion?.propio} turno={animacion?.turno} feedback={animacion?.feedback?.propio} />
    <Combatiente criatura={encuentro.salvaje} efectos={animacion?.rival} turno={animacion?.turno} feedback={animacion?.feedback?.rival} />
    {animacion && <div key={animacion.turno} className="arena__proyectiles" aria-hidden="true">
      {animacion.ataque && <i className="arena__proyectil" data-elemento={activa?.elemento ?? especieActiva?.elemento} />}
      {animacion.respuesta && <i className="arena__proyectil arena__proyectil--rival" data-elemento={encuentro.salvaje.especie.elemento} />}
      {animacion.captura && <>
        <i className="arena__sello-volador" data-elemento={animacion.captura.elemento} />
        <div className={`arena__sello-orbe ${animacion.captura.exito ? 'arena__sello-orbe--exito' : 'arena__sello-orbe--fallo'}`}>
          <span className="arena__sello-anillo" />
          <span className="arena__sello-nucleo" />
          <strong className="arena__sello-cartel">{animacion.captura.exito ? '¡Vínculo sellado!' : '¡El sello falló!'}</strong>
        </div>
      </>}
    </div>}
  </section>
}
