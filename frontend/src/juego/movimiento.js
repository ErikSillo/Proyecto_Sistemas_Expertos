// Geometría de la escena en coordenadas del mapa (960 × 640).
export const OBSTACULOS_ALDEA = [
  { x: 60, y: 70, ancho: 190, alto: 180 }, // santuario
  { x: 276, y: 62, ancho: 145, alto: 160 },
  { x: 590, y: 85, ancho: 115, alto: 145 },
  { x: 720, y: 165, ancho: 215, alto: 135 }, // mercado
  { x: 178, y: 340, ancho: 125, alto: 130 },
  { x: 670, y: 345, ancho: 120, alto: 125 },
  { x: 350, y: 400, ancho: 260, alto: 165 },
  { x: 430, y: 265, ancho: 105, alto: 65 },
]

const RADIO_CUSTODIO = 8
const dentroDelMapa = ({ x, y }) => x >= 18 && x <= 942 && y >= 18 && y <= 622

function cruzaObstaculo(inicio, fin, obstaculo) {
  const dx = fin.x - inicio.x
  const dy = fin.y - inicio.y
  if ('radioX' in obstaculo) {
    const rx = obstaculo.radioX + RADIO_CUSTODIO
    const ry = obstaculo.radioY + RADIO_CUSTODIO
    const x = (inicio.x - obstaculo.x) / rx
    const y = (inicio.y - obstaculo.y) / ry
    const vx = dx / rx
    const vy = dy / ry
    const longitud = vx * vx + vy * vy
    const t = longitud ? Math.max(0, Math.min(1, -(x * vx + y * vy) / longitud)) : 0
    return (x + vx * t) ** 2 + (y + vy * t) ** 2 <= 1
  }

  let entrada = 0
  let salida = 1
  for (const [origen, cambio, borde, medida] of [
    [inicio.x, dx, obstaculo.x, obstaculo.ancho],
    [inicio.y, dy, obstaculo.y, obstaculo.alto],
  ]) {
    const minimo = borde - RADIO_CUSTODIO
    const maximo = borde + medida + RADIO_CUSTODIO
    if (!cambio) {
      if (origen < minimo || origen > maximo) return false
      continue
    }
    const primero = (minimo - origen) / cambio
    const segundo = (maximo - origen) / cambio
    entrada = Math.max(entrada, Math.min(primero, segundo))
    salida = Math.min(salida, Math.max(primero, segundo))
    if (entrada > salida) return false
  }
  return true
}

export function pasoLibre(inicio, fin, obstaculos) {
  return dentroDelMapa(inicio) && dentroDelMapa(fin)
    && !obstaculos.some(obstaculo => cruzaObstaculo(inicio, fin, obstaculo))
}

export function libre(x, y, obstaculos) {
  const punto = { x, y }
  return pasoLibre(punto, punto, obstaculos)
}

// Consume toda la distancia disponible, incluso al cruzar varios puntos de la ruta.
export function avanzarRuta(posicion, ruta, distancia, obstaculos) {
  let { x, y } = posicion
  const restanteRuta = ruta.slice()
  let restante = distancia
  while (restanteRuta.length && restante > 0) {
    const dx = restanteRuta[0].x - x, dy = restanteRuta[0].y - y
    const tramo = Math.hypot(dx, dy)
    if (tramo < 0.01) { restanteRuta.shift(); continue }
    const avance = Math.min(restante, tramo)
    const siguienteX = x + dx / tramo * avance, siguienteY = y + dy / tramo * avance
    if (!pasoLibre({ x, y }, { x: siguienteX, y: siguienteY }, obstaculos)) return { x, y, ruta: [] }
    x = siguienteX; y = siguienteY; restante -= avance
    if (avance >= tramo) restanteRuta.shift()
  }
  return { x, y, ruta: restanteRuta }
}

// Una cuadrícula pequeña evita que tocar detrás de una casa haga atravesarla.
export function buscarCamino(inicio, fin, obstaculos) {
  if (pasoLibre(inicio, fin, obstaculos)) return [fin]
  const paso = 20, columnas = 48, filas = 32
  const punto = (i) => ({ x: (i % columnas) * paso + 10, y: Math.floor(i / columnas) * paso + 10 })
  const indicesLibres = []
  for (let i = 0; i < columnas * filas; i++) { const p = punto(i); if (libre(p.x, p.y, obstaculos)) indicesLibres.push(i) }
  const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const origen = indicesLibres
    .sort((a, b) => distancia(punto(a), inicio) - distancia(punto(b), inicio))
    .find(i => pasoLibre(inicio, punto(i), obstaculos))
  if (origen === undefined) return []
  const cola = [origen]
  const anteriores = new Map([[origen, null]])
  let meta = origen
  const finLibre = libre(fin.x, fin.y, obstaculos)
  let enlaceDirecto = false
  for (let cabeza = 0; cabeza < cola.length; cabeza++) {
    const actual = cola[cabeza], col = actual % columnas, fila = Math.floor(actual / columnas)
    const posicion = punto(actual)
    if (distancia(posicion, fin) < distancia(punto(meta), fin)) meta = actual
    if (finLibre && pasoLibre(posicion, fin, obstaculos)) {
      meta = actual
      enlaceDirecto = true
      break
    }
    for (const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
      const x = col+dx, y = fila+dy
      if (x < 0 || x >= columnas || y < 0 || y >= filas) continue
      const siguiente = y*columnas+x, p = punto(siguiente)
      if (!anteriores.has(siguiente) && pasoLibre(posicion, p, obstaculos)) { anteriores.set(siguiente,actual); cola.push(siguiente) }
    }
  }
  const ruta = []
  for (let i = meta; i !== null; i = anteriores.get(i)) ruta.push(punto(i))
  ruta.reverse()
  if (enlaceDirecto) ruta.push(fin)
  return ruta
}
