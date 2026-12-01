import { entorno } from '../config/entorno.js'

const niveles = Object.freeze({ DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 })
const claveSensible = /password|contrase[nñ]a|token|authorization|cookie|secret|database[_-]?url/i

function ocultarSecretos(texto) {
    return texto
        .replaceAll(entorno.JWT_SECRET, '[OCULTO]')
        .replaceAll(entorno.DATABASE_URL, '[OCULTO]')
        .replace(/Bearer\s+[^\s"\\]+/gi, 'Bearer [OCULTO]')
        .replace(/postgres(?:ql)?:\/\/[^\s"\\]+/gi, '[CONEXION OCULTA]')
}

function serializar(datos) {
    const visitados = new WeakSet()
    return JSON.stringify(datos, (clave, valor) => {
        if (claveSensible.test(clave)) return '[OCULTO]'
        if (typeof valor === 'string') return ocultarSecretos(valor)
        if (typeof valor === 'bigint') return valor.toString()
        if (valor && typeof valor === 'object') {
            if (visitados.has(valor)) return '[CIRCULAR]'
            visitados.add(valor)
            if (valor instanceof Error) {
                return {
                    nombre: valor.name,
                    mensaje: valor.message,
                    codigo: valor.code,
                    pila: valor.stack,
                    causa: valor.cause
                }
            }
        }
        return valor
    })
}

export function crearLogger(nivel = entorno.LOG_NIVEL, escribir = (linea) => console.log(linea)) {
    if (!Object.hasOwn(niveles, nivel)) throw new Error('Nivel de registro inválido')

    const registrar = (nivelMensaje, mensaje, datos) => {
        if (niveles[nivelMensaje] < niveles[nivel]) return
        const texto = String(mensaje).replace(/[\r\n]+/g, ' ')
        const detalle = datos === undefined ? '' : ` ${serializar(datos)}`
        escribir(ocultarSecretos(`${new Date().toISOString()} [${nivelMensaje}] ${texto}${detalle}`))
    }

    return Object.freeze({
        debug: (mensaje, datos) => registrar('DEBUG', mensaje, datos),
        info: (mensaje, datos) => registrar('INFO', mensaje, datos),
        warn: (mensaje, datos) => registrar('WARN', mensaje, datos),
        error: (mensaje, datos) => registrar('ERROR', mensaje, datos)
    })
}

export const logger = crearLogger()
