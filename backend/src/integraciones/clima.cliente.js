import { z } from 'zod'
import { entorno } from '../config/entorno.js'

const respuestaClima = z.object({ current: z.object({
    temperature_2m: z.number().finite(), precipitation: z.number().nonnegative(), wind_speed_10m: z.number().nonnegative()
}) })

export async function consultarClima(solicitar = fetch) {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.search = new URLSearchParams({
        latitude: entorno.CLIMA_LATITUD, longitude: entorno.CLIMA_LONGITUD,
        current: 'temperature_2m,precipitation,wind_speed_10m',
        temperature_unit: 'celsius', precipitation_unit: 'mm', wind_speed_unit: 'kmh', forecast_days: '1'
    }).toString()
    const controlador = new AbortController()
    const temporizador = setTimeout(() => controlador.abort(), 3000)
    try {
        const respuesta = await solicitar(url, { signal: controlador.signal })
        if (!respuesta.ok) throw new Error(`Open-Meteo respondió HTTP ${respuesta.status}`)
        const { current } = respuestaClima.parse(await respuesta.json())
        return { temperatura: current.temperature_2m, precipitacion: current.precipitation, viento: current.wind_speed_10m }
    } finally {
        clearTimeout(temporizador)
    }
}
