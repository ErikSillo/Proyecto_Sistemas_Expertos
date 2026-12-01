import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.DATABASE_URL = 'postgres://prueba:prueba@localhost:1/prueba'
process.env.JWT_SECRET = 'secreto_de_pruebas_clima_de_32_caracteres'
process.env.LOG_NIVEL = 'ERROR'
const { crearServicioClima, DURACION_CACHE } = await import('../src/services/clima.services.js')
const { consultarClima } = await import('../src/integraciones/clima.cliente.js')

test('Open-Meteo usa los parámetros actuales y valida su respuesta', async () => {
    const clima = await consultarClima(async (url, opciones) => {
        assert.equal(url.hostname, 'api.open-meteo.com')
        assert.equal(url.searchParams.get('current'), 'temperature_2m,precipitation,wind_speed_10m')
        assert.equal(url.searchParams.get('wind_speed_unit'), 'kmh')
        assert.ok(opciones.signal instanceof AbortSignal)
        return { ok: true, json: async () => ({ current: { temperature_2m: 31, precipitation: 1, wind_speed_10m: 5 } }) }
    })
    assert.deepEqual(clima, { temperatura: 31, precipitacion: 1, viento: 5 })
    await assert.rejects(consultarClima(async () => ({ ok: false, status: 503 })))
    await assert.rejects(consultarClima(async () => ({ ok: true, json: async () => ({ current: {} }) })))
})

test('la caché dura 30 minutos, agrupa llamadas concurrentes y usa clima neutro si la API falla', async () => {
    let momento = 0
    let llamadas = 0
    const servicio = crearServicioClima(async () => {
        llamadas += 1
        return { temperatura: 31, precipitacion: 0, viento: 0 }
    }, () => momento)
    const [primero, segundo] = await Promise.all([servicio(), servicio()])
    assert.equal(llamadas, 1)
    assert.equal(primero, segundo)
    assert.equal(primero.elementoFavorecido, 'ASCUA')
    momento = DURACION_CACHE - 1
    await servicio()
    assert.equal(llamadas, 1)
    momento += 1
    await servicio()
    assert.equal(llamadas, 2)
    const sinRed = crearServicioClima(async () => { throw new Error('Servicio caído') })
    const neutro = await sinRed()
    assert.equal(neutro.fuente, 'neutro')
    assert.equal(neutro.precipitacion, 0)
    assert.equal(neutro.viento, 0)
})
