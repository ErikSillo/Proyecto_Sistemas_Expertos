export function inclinacionHierba(angulo, mata, personaje, velocidad, delta, explorando) {
  const dx = personaje.x - mata.x
  const distancia = Math.hypot(dx, personaje.y - mata.y)
  const radio = explorando ? 120 : 65
  const contacto = Math.max(0, 1 - distancia / radio)
  const intensidad = explorando ? 1 : Math.min(1, velocidad / 0.16)
  const objetivo = -Math.sign(dx || 1) * 23 * contacto * intensidad
  const respuesta = Math.abs(objetivo) > Math.abs(angulo) ? 55 : 135
  return objetivo + (angulo - objetivo) * Math.exp(-delta / respuesta)
}

export function roceDeBestia(mata, foco, tiempo) {
  const distancia = Math.hypot(mata.x - foco.x, mata.y - foco.y)
  const fase = (tiempo - distancia * 3) / 430
  if (distancia >= 60 || fase <= 0 || fase >= 1) return 0
  return Math.sin(Math.PI * fase) ** 2 * (1 - distancia / 60) * 14
}
