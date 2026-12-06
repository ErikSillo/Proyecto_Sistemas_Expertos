export const CLAVE_ORACULO = 'vaelthyra.oraculo'

const VENTAJAS = {
  ASCUA: 'RAIZ',
  RAIZ: 'VENDAVAL',
  VENDAVAL: 'CORRIENTE',
  CORRIENTE: 'ASCUA',
}

function multiplicador(atacante, defensor) {
  if (!atacante || !defensor) return 1
  if (VENTAJAS[atacante] === defensor) return 1.5
  if (VENTAJAS[defensor] === atacante) return 0.75
  return 1
}

function obtenerStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function oraculoActivo() {
  const storage = obtenerStorage()
  if (!storage) return true
  try {
    return storage.getItem(CLAVE_ORACULO) !== 'off'
  } catch {
    return true
  }
}

export function alternarOraculo() {
  const nuevo = !oraculoActivo()
  const storage = obtenerStorage()
  if (storage) {
    try {
      storage.setItem(CLAVE_ORACULO, nuevo ? 'on' : 'off')
    } catch {
      // Ignorar errores de almacenamiento.
    }
  }
  return nuevo
}

/**
 * Motor de inferencia basado en reglas para recomendar la acción óptima en combate.
 */
export function recomendarAccionCombate({ encuentro, criaturas = [], objetos = [] }) {
  if (!encuentro) return null
  const reglas = []

  // R1: Captura cuando el salvaje ya cayó a 0 HP.
  if (encuentro.puedeCapturar) {
    const sellos = objetos.filter((o) => o.tipo === 'SELLO' && o.cantidad > 0).sort((a, b) => (b.valor ?? 0) - (a.valor ?? 0))
    if (sellos.length > 0) {
      reglas.push('R1: El rival tiene 0 HP y dispones de Sellos Rúnicos.')
      return {
        accion: 'CAPTURAR',
        titulo: `Usa ${sellos[0].nombre} para capturar`,
        explicacion: `${encuentro.salvaje.especie.nombre} está debilitado. Aprovecha el sello de mayor potencia disponible.`,
        reglas,
      }
    }
    reglas.push('R1: El rival tiene 0 HP pero no quedan Sellos Rúnicos.')
    return {
      accion: 'CONTINUAR',
      titulo: 'Cierra el encuentro',
      explicacion: 'No tienes sellos de captura; pulsa Continuar para asegurar tus recompensas.',
      reglas,
    }
  }

  const activa = encuentro.criaturaActiva
  const elemSalvaje = encuentro.salvaje?.especie?.elemento
  const elemPropio = activa?.elemento ?? criaturas.find((c) => c.id === activa?.id)?.especie?.elemento
  const factor = multiplicador(elemPropio, elemSalvaje)
  const ratioHp = activa?.hpMax ? activa.hpActual / activa.hpMax : 1
  const ratioVit = encuentro.custodio?.vitalidadMax ? encuentro.custodio.vitalidad / encuentro.custodio.vitalidadMax : 1
  const curaciones = objetos.filter((o) => o.tipo === 'CURACION' && o.cantidad > 0).sort((a, b) => (b.valor ?? 0) - (a.valor ?? 0))

  // R2: Curación crítica.
  if (activa && ratioHp <= 0.3 && curaciones.length > 0) {
    reglas.push(`R2: HP de ${activa.nombre} en estado crítico (${Math.round(ratioHp * 100)}%) y hay curaciones disponibles.`)
    return {
      accion: 'CURAR',
      titulo: `Cura con ${curaciones[0].nombre}`,
      explicacion: `${activa.nombre} corre riesgo de caer este turno; prioriza restaurar su HP.`,
      reglas,
    }
  }

  // R3: Relevo táctico si hay desventaja elemental y existe mejor opción viva.
  if (factor < 1) {
    reglas.push(`R3a: ${elemPropio} tiene desventaja (0.75×) frente a ${elemSalvaje}.`)
    const candidatas = criaturas
      .filter((c) => c.hpActual > 0 && c.id !== activa?.id)
      .map((c) => ({ criatura: c, mult: multiplicador(c.especie?.elemento, elemSalvaje) }))
      .sort((a, b) => b.mult - a.mult)

    if (candidatas[0] && candidatas[0].mult > factor) {
      const mejor = candidatas[0].criatura
      reglas.push(`R3b: ${mejor.nombre} (${mejor.especie?.elemento}) ofrece multiplicador ${candidatas[0].mult}×.`)
      return {
        accion: 'RELEVAR',
        criaturaSugerida: mejor,
        titulo: `Releva a ${mejor.nombre}`,
        explicacion: `Evita el daño reducido de ${elemPropio} cambiando a ${mejor.nombre} (${mejor.especie?.elemento}).`,
        reglas,
      }
    }
  }

  // R4: Técnica elemental especial cargada.
  if (encuentro.especialDisponible) {
    const nombreHab = encuentro.habilidadEspecial?.nombre ?? 'Técnica especial'
    reglas.push(`R4: Turno par con técnica elemental (${nombreHab}) cargada (afinidad ${factor}×).`)
    return {
      accion: 'ESPECIAL',
      titulo: `Desata ${nombreHab}`,
      explicacion: factor > 1
        ? `Tienes ventaja elemental (1.5×) y ${nombreHab} lista para máximo impacto.`
        : `${nombreHab} está disponible este turno para infligir daño potenciado y activar su efecto elemental.`,
      reglas,
    }
  }

  // R5: Defensa preventiva cuando la vitalidad del Custodio o el HP sin curas es bajo.
  if (ratioVit <= 0.3 || (ratioHp <= 0.25 && curaciones.length === 0)) {
    reglas.push('R5: Vitalidad del Custodio o HP crítico sin objetos curativos.')
    return {
      accion: 'DEFENDER',
      titulo: 'Adopta postura defensiva',
      explicacion: 'Reduce el daño entrante a la mitad para proteger el vínculo del Custodio.',
      reglas,
    }
  }

  // R6: Ataque estándar.
  reglas.push(`R6: Afinidad elemental ${elemPropio ?? 'NEUTRA'} vs ${elemSalvaje ?? 'NEUTRA'} = ${factor}×.`)
  return {
    accion: 'ATACAR',
    titulo: factor > 1 ? 'Ataca con ventaja elemental' : 'Ejecuta un ataque',
    explicacion: factor > 1
      ? `${elemPropio} es muy eficaz contra ${elemSalvaje} (1.5× daño).`
      : factor < 1
        ? `El ataque será poco eficaz (0.75×), pero no hay un relevo con mejor afinidad disponible.`
        : 'Combate equilibrado; presiona ofensivamente mientras se recarga tu técnica especial.',
    reglas,
  }
}
