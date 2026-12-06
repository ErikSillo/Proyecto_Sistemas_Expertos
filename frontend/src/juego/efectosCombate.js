const PATRON_ATAQUE = /(?:ataca|desata [^:]+):\s*(\d+)\s*de daño/i

function detectarEficacia(evento = '') {
  if (/muy eficaz/i.test(evento)) return 'muy-eficaz'
  if (/poco eficaz/i.test(evento)) return 'poco-eficaz'
  return null
}

/**
 * Extrae el feedback visual de daño, curación y eficacia elemental a partir
 * del estado previo, la acción enviada y la respuesta del servidor.
 */
export function extraerFeedbackCombate({ encuentroAnterior, respuesta, accion }) {
  const eventos = respuesta?.eventos ?? []
  const eventosAtaque = eventos.filter((evento) => PATRON_ATAQUE.test(evento))

  let rival = null
  let propio = null

  if (accion === 'ataques' || accion === 'especiales') {
    const eventoRival = eventosAtaque[0]
    const matchRival = eventoRival?.match(PATRON_ATAQUE)
    const danioRival = matchRival
      ? Number(matchRival[1])
      : Math.max(0, (encuentroAnterior?.salvaje?.hpActual ?? 0) - (respuesta?.encuentro?.salvaje?.hpActual ?? 0))

    rival = {
      texto: `-${danioRival}`,
      variante: 'danio',
      eficacia: detectarEficacia(eventoRival),
      retraso: false,
    }
  }

  if (accion === 'curaciones') {
    const hpAntes = encuentroAnterior?.criaturaActiva?.hpActual ?? 0
    const hpDespues = respuesta?.encuentro?.criaturaActiva?.hpActual ?? hpAntes
    const curacion = Math.max(0, hpDespues - hpAntes)
    if (curacion > 0) {
      propio = {
        texto: `+${curacion}`,
        variante: 'curacion',
        eficacia: null,
        retraso: false,
      }
    }
  }

  if (respuesta?.acciones?.ataqueSalvaje && !propio) {
    const eventoPropio = (accion === 'ataques' || accion === 'especiales') ? eventosAtaque.at(-1) : eventosAtaque[0]
    const matchPropio = eventoPropio?.match(PATRON_ATAQUE)
    const mismaActiva = encuentroAnterior?.criaturaActiva?.id &&
      encuentroAnterior.criaturaActiva.id === respuesta?.encuentro?.criaturaActiva?.id
    const danioPropio = matchPropio
      ? Number(matchPropio[1])
      : mismaActiva
        ? Math.max(0, (encuentroAnterior.criaturaActiva.hpActual ?? 0) - (respuesta.encuentro.criaturaActiva.hpActual ?? 0))
        : 0

    propio = {
      texto: `-${danioPropio}`,
      variante: 'danio',
      eficacia: detectarEficacia(eventoPropio),
      retraso: true,
    }
  }

  return { propio, rival }
}
