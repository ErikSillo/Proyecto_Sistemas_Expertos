export default function EstadisticasCriatura({ ataque, defensa }) {
  if (ataque == null || defensa == null) return null

  return <span className="estadisticas-criatura">
    <span>Ataque <b>{ataque}</b></span>
    <span>Defensa <b>{defensa}</b></span>
  </span>
}
