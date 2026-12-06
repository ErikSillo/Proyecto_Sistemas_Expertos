import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarRuta, buscarCamino, libre, OBSTACULOS_ALDEA, pasoLibre } from '../src/juego/movimiento.js'
import { MAPAS_GRAFICOS } from '../src/juego/puntosMapa.js'

test('el camino evita edificios y llega a los servicios de la aldea', () => {
  for (const destino of [{x:160,y:255},{x:800,y:300},{x:510,y:115}]) {
    const ruta=buscarCamino({x:420,y:360},destino,OBSTACULOS_ALDEA)
    assert.ok(ruta.length>0)
    assert.ok(ruta.every(p=>libre(p.x,p.y,OBSTACULOS_ALDEA)))
    const ultimo=ruta.at(-1)
    assert.ok(Math.hypot(ultimo.x-destino.x,ultimo.y-destino.y)<105)
  }
})
test('un edificio bloquea el movimiento y el sendero conserva los límites', () => {
  assert.equal(libre(400,450,OBSTACULOS_ALDEA),false)
  assert.equal(libre(-1,200,[]),false)
  assert.equal(libre(420,360,OBSTACULOS_ALDEA),true)
})

test('una roca bloquea el paso aunque el siguiente punto quede detrás de ella', () => {
  const roca = { x: 150, y: 100, radioX: 15, radioY: 12 }
  assert.equal(libre(150, 100, [roca]), false)
  assert.equal(pasoLibre({ x: 100, y: 100 }, { x: 200, y: 100 }, [roca]), false)
  const avance = avanzarRuta({ x: 100, y: 100 }, [{ x: 200, y: 100 }], 100, [roca])
  assert.equal(avance.x, 100)
  const rodeo = buscarCamino({ x: 100, y: 100 }, { x: 200, y: 100 }, [roca])
  assert.ok(rodeo.some(punto => punto.y !== 100))
  assert.equal(avanzarRuta({ x: 100, y: 100 }, rodeo, 500, [roca]).x, 200)
})

test('los mapas ilustrados bloquean los objetos sólidos y conservan acceso a las salidas', () => {
  const solidos = {
    ALDEA_LUMYR: [350, 160],
    SENDERO_SUSURROS: [245, 121],
    PRADERA_ASCUAS: [188, 116],
    RIO_MIRLYN: [190, 137],
    ESPESURA_ARCANA: [371, 205],
    RIO_MIRLYN_PROFUNDO: [273, 81],
    GRUTA_ECO_ETERNO: [586, 143],
    FORJALLAMA: [175, 117],
    CIELOS_FORJALLAMA: [215, 185],
    CORAZON_VELO: [535, 124],
  }
  for (const [codigo, mapa] of Object.entries(MAPAS_GRAFICOS)) {
    const obstaculos = mapa.obstaculos
    assert.ok(obstaculos?.length, codigo)
    assert.equal(libre(...solidos[codigo], obstaculos), false, codigo)
    const [x, y] = mapa.inicio ?? [420, 360]
    const inicio = { x, y }
    assert.ok(libre(inicio.x, inicio.y, obstaculos), codigo)
    for (const salida of mapa.puntos.filter(punto => punto.destino)) {
      const ruta = buscarCamino(inicio, salida, obstaculos)
      const final = avanzarRuta(inicio, ruta, 4000, obstaculos)
      assert.ok(Math.hypot(final.x - salida.x, final.y - salida.y) < salida.radio, salida.destino)
    }
  }
})

test('la velocidad se conserva al recorrer varios puntos a distintas tasas de cuadros', () => {
  const medir = cuadros => {
    let estado = { x: 100, y: 100, ruta: Array.from({length: 20}, (_, i) => ({x: 110 + 10 * i, y: 100})) }
    for (let i = 0; i < cuadros; i++) estado = avanzarRuta(estado, estado.ruta, 170 / cuadros, [])
    return estado.x
  }
  for (const fps of [30, 60, 144]) assert.ok(Math.abs(medir(fps) - 270) < 0.01)
})

test('las ramas que sobresalen bloquean el paso fuera de la huella del tronco', () => {
  const ramas = {
    ALDEA_LUMYR: [125, 38],
    SENDERO_SUSURROS: [235, 45],
    PRADERA_ASCUAS: [277, 38],
    RIO_MIRLYN: [208, 35],
    ESPESURA_ARCANA: [460, 53],
  }
  for (const [zona, [x, y]] of Object.entries(ramas)) {
    assert.equal(libre(x, y, MAPAS_GRAFICOS[zona].obstaculos), false, zona)
  }
})
