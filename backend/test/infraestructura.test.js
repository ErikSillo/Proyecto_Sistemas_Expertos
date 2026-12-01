import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { once } from 'node:events'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import express from 'express'
import compression from 'compression'
import { z } from 'zod'

// Entorno exclusivo de las pruebas. No se modifica el .env del equipo.
const variablesPrueba = {
    DATABASE_URL: 'postgres://prueba:prueba@127.0.0.1:1/pruebas',
    JWT_SECRET: 'secreto_exclusivo_de_pruebas_con_32_caracteres',
    LOG_NIVEL: 'DEBUG'
}
Object.assign(process.env, variablesPrueba)

const { entorno, validarEntorno } = await import('../src/config/entorno.js')
const { crearLogger } = await import('../src/utils/logger.js')
const { ErrorAplicacion } = await import('../src/utils/ErrorAplicacion.js')
const { registro } = await import('../src/middlewares/registro.middleware.js')
const { validar } = await import('../src/middlewares/validacion.middleware.js')
const { rutaNoEncontrada, manejarErrores } = await import('../src/middlewares/middleware.js')
const { respuestaExitosa } = await import('../src/views/respuesta.vista.js')
const { sequelize: pool } = await import('../src/config/db.js')
const { default: app } = await import('../src/app.js')

const aplicacionPrueba = express()
aplicacionPrueba.use(registro)
aplicacionPrueba.use(compression())
aplicacionPrueba.use(express.json({ limit: '100kb' }))
aplicacionPrueba.post('/validaciones/:id', validar({
    body: z.object({ email: z.string().trim().toLowerCase().email() }).strict(),
    params: z.object({ id: z.coerce.number().int().positive() }),
    query: z.object({ pagina: z.coerce.number().int().positive().default(1) }).strict()
}), (req, res) => {
    res.json(respuestaExitosa({
        body: req.body, params: req.params, consulta: req.consulta, queryOriginal: req.query
    }))
})
aplicacionPrueba.get('/errores/:tipo', async (req) => {
    if (req.params.tipo === 'INESPERADO') {
        throw new Error(`Detalle privado: ${variablesPrueba.JWT_SECRET}`)
    }
    throw new ErrorAplicacion(req.params.tipo, 'Operación rechazada')
})
aplicacionPrueba.get('/grande', (req, res) => {
    res.json(respuestaExitosa({ texto: 'a'.repeat(4096) }))
})
aplicacionPrueba.get('/redireccion', (req, res) => res.redirect('/grande'))
aplicacionPrueba.use(rutaNoEncontrada)
aplicacionPrueba.use(manejarErrores)

const registros = []
const consultaOriginal = pool.query
const consolaOriginal = console.log
let servidor
let servidorPrueba
let baseUrl
let basePrueba

before(async () => {
    console.log = (linea) => registros.push(linea)
    servidor = app.listen(0, '127.0.0.1')
    servidorPrueba = aplicacionPrueba.listen(0, '127.0.0.1')
    await Promise.all([once(servidor, 'listening'), once(servidorPrueba, 'listening')])
    baseUrl = `http://127.0.0.1:${servidor.address().port}`
    basePrueba = `http://127.0.0.1:${servidorPrueba.address().port}`
})

after(async () => {
    console.log = consolaOriginal
    pool.query = consultaOriginal
    await Promise.all([servidor, servidorPrueba].map((actual) => new Promise((resolve, reject) => {
        actual.close((error) => error ? reject(error) : resolve())
    })))
    await pool.close()
})

test('el entorno exige configuración válida, aplica valores por defecto y queda congelado', () => {
    const config = validarEntorno({
        DATABASE_URL: variablesPrueba.DATABASE_URL, JWT_SECRET: variablesPrueba.JWT_SECRET
    })
    assert.equal(config.PORT, 3000)
    assert.equal(config.JWT_EXPIRA, '2h')
    assert.equal(config.LOG_NIVEL, 'INFO')
    assert.equal(config.CORS_ORIGEN, 'http://localhost:5173')
    assert.equal(config.CLIMA_LATITUD, 14.0723)
    assert.equal(config.CLIMA_LONGITUD, -87.1921)
    assert.equal(Object.isFrozen(config), true)
    assert.throws(() => { config.PORT = 1234 }, TypeError)

    for (const [campo, valor] of [
        ['DATABASE_URL', undefined], ['DATABASE_URL', 'no-es-url'],
        ['DATABASE_URL', 'https://ejemplo.com'], ['JWT_SECRET', undefined],
        ['JWT_SECRET', 'corto'], ['JWT_SECRET', ' '.repeat(40)],
        ['PORT', 0], ['PORT', 65536], ['PORT', 'abc'], ['LOG_NIVEL', 'TRACE'], ['JWT_EXPIRA', 'invalida'],
        ['CLIMA_LATITUD', 91], ['CLIMA_LONGITUD', -181], ['CORS_ORIGEN', 'invalido']
    ]) {
        assert.throws(() => validarEntorno({ ...variablesPrueba, [campo]: valor }), (error) => {
            assert.match(error.message, new RegExp(campo))
            assert.equal(error.message.includes(variablesPrueba.JWT_SECRET), false)
            assert.equal(error.message.includes(variablesPrueba.DATABASE_URL), false)
            return true
        })
    }
})

test('el servidor termina antes de escuchar si la configuración es inválida', () => {
    const proceso = spawnSync(process.execPath, ['src/server.js'], {
        cwd: fileURLToPath(new URL('..', import.meta.url)),
        env: { ...process.env, DATABASE_URL: 'invalida', JWT_SECRET: 'corto' },
        encoding: 'utf8', timeout: 5000
    })
    assert.equal(proceso.error, undefined)
    assert.equal(proceso.status, 1)
    assert.match(proceso.stderr, /DATABASE_URL/)
    assert.match(proceso.stderr, /JWT_SECRET/)
    assert.equal(proceso.stdout.includes('API escuchando'), false)
})

test('el logger filtra por nivel y no expone secretos en los datos o los errores', () => {
    const lineas = []
    const log = crearLogger('WARN', (linea) => lineas.push(linea))
    log.debug('detalle')
    log.info('información')
    log.warn('advertencia', { intentos: 2 })
    const circular = {}
    circular.referencia = circular
    log.error('fallo', {
        password: 'clave-que-no-se-publica',
        anidado: { token: 'token-privado', authorization: 'Bearer token-privado' },
        error: new Error(`Fallo: ${entorno.JWT_SECRET}; ${entorno.DATABASE_URL}`),
        cantidad: 1n, circular
    })
    assert.equal(lineas.length, 2)
    assert.match(lineas[0], /^\d{4}-\d{2}-\d{2}T.+Z \[WARN\] advertencia /)
    assert.match(lineas[1], /\[ERROR\]/)
    assert.match(lineas[1], /\[OCULTO\]/)
    for (const secreto of ['clave-que-no-se-publica', 'token-privado', entorno.JWT_SECRET, entorno.DATABASE_URL]) {
        assert.equal(lineas[1].includes(secreto), false)
    }
    const datos = JSON.parse(lineas[1].split(' fallo ')[1])
    assert.equal(datos.circular.referencia, '[CIRCULAR]')
    assert.equal(datos.cantidad, '1')
    assert.throws(() => crearLogger('TRACE'), /Nivel de registro/)
})

test('GET /api/salud conserva HTTP 200 y el contrato sin envolverlo en datos', async () => {
    let consultas = 0
    pool.query = async (sql) => {
        assert.equal(sql, 'SELECT 1')
        consultas += 1
        return { rows: [] }
    }
    const respuesta = await fetch(`${baseUrl}/api/salud`, { headers: { Origin: entorno.CORS_ORIGEN } })
    assert.equal(respuesta.status, 200)
    assert.equal(respuesta.headers.get('access-control-allow-origin'), entorno.CORS_ORIGEN)
    assert.deepEqual(await respuesta.json(), { ok: true, db: true })
    assert.equal(consultas, 1)
})

test('GET /api/salud conserva HTTP 500 ante una base no disponible', async () => {
    pool.query = async () => { throw new Error('Base no disponible durante la prueba') }
    const respuesta = await fetch(`${baseUrl}/api/salud`)
    assert.equal(respuesta.status, 500)
    assert.deepEqual(await respuesta.json(), { ok: false, db: false })
})

test('las respuestas 404, 400 y 413 mantienen mensaje y agregan ok y codigo', async () => {
    const inexistente = await fetch(`${baseUrl}/inexistente`)
    assert.equal(inexistente.status, 404)
    assert.deepEqual(await inexistente.json(), {
        ok: false, mensaje: 'Ruta no encontrada', codigo: 'NO_ENCONTRADO'
    })
    const jsonInvalido = await fetch(`${baseUrl}/api/salud`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
    })
    assert.equal(jsonInvalido.status, 400)
    assert.deepEqual(await jsonInvalido.json(), {
        ok: false, mensaje: 'El cuerpo JSON no es válido', codigo: 'VALIDACION'
    })
    const excesivo = await fetch(`${baseUrl}/api/salud`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: 'a'.repeat(110000) })
    })
    assert.equal(excesivo.status, 413)
    assert.deepEqual(await excesivo.json(), {
        ok: false, mensaje: 'El cuerpo de la solicitud es demasiado grande', codigo: 'CUERPO_EXCESIVO'
    })
})

test('validar limpia body y params y coloca query en req.consulta para Express 5', async () => {
    const respuesta = await fetch(`${basePrueba}/validaciones/2?pagina=3`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '  ALGUIEN@EJEMPLO.COM  ' })
    })
    assert.equal(respuesta.status, 200)
    assert.deepEqual(await respuesta.json(), {
        ok: true, datos: {
            body: { email: 'alguien@ejemplo.com' }, params: { id: 2 },
            consulta: { pagina: 3 }, queryOriginal: { pagina: '3' }
        }
    })
})

test('validar rechaza campos adicionales e identifica errores de body, params y query', async () => {
    const respuesta = await fetch(`${basePrueba}/validaciones/0?pagina=0`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'invalido', esquirlas: 999 })
    })
    assert.equal(respuesta.status, 400)
    const datos = await respuesta.json()
    assert.equal(datos.ok, false)
    assert.equal(datos.codigo, 'VALIDACION')
    assert.equal(datos.mensaje, 'Datos inválidos')
    const campos = datos.detalles.map((detalle) => detalle.campo)
    for (const campo of ['email', 'esquirlas', 'id', 'pagina']) assert.ok(campos.includes(campo))
    assert.equal(Object.hasOwn(datos.detalles[0], 'input'), false)
})

test('los errores de aplicación se traducen a HTTP y los errores async inesperados se ocultan', async () => {
    for (const [tipo, estado] of Object.entries({
        VALIDACION: 400, NO_AUTENTICADO: 401, PROHIBIDO: 403,
        NO_ENCONTRADO: 404, CONFLICTO: 409, REGLA: 422
    })) {
        const respuesta = await fetch(`${basePrueba}/errores/${tipo}`)
        assert.equal(respuesta.status, estado)
        assert.deepEqual(await respuesta.json(), { ok: false, mensaje: 'Operación rechazada', codigo: tipo })
    }
    for (const tipo of ['INESPERADO', 'TIPO_DESCONOCIDO']) {
        const respuesta = await fetch(`${basePrueba}/errores/${tipo}`)
        assert.equal(respuesta.status, 500)
        assert.deepEqual(await respuesta.json(), {
            ok: false, mensaje: 'Error interno del servidor', codigo: 'ERROR_INTERNO'
        })
    }
})

test('compression negocia Gzip para una respuesta JSON grande', async () => {
    const respuesta = await fetch(`${basePrueba}/grande`, { headers: { 'Accept-Encoding': 'gzip' } })
    assert.equal(respuesta.headers.get('content-encoding'), 'gzip')
    assert.deepEqual(await respuesta.json(), { ok: true, datos: { texto: 'a'.repeat(4096) } })
})

test('el registro HTTP usa niveles y no incluye consultas, credenciales ni cuerpos', async () => {
    const marca = registros.length
    await fetch(`${basePrueba}/redireccion`, { redirect: 'manual' })
    await fetch(`${basePrueba}/inexistente?token=token-del-query`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token-del-header' },
        body: JSON.stringify({ password: 'clave-del-cuerpo' })
    })
    const lineas = registros.slice(marca)
    assert.ok(lineas.some((linea) => /\[INFO\].+302 \([\d.]+ ms\)/.test(linea)))
    assert.ok(lineas.some((linea) => /\[WARN\].+404 \([\d.]+ ms\)/.test(linea)))
    assert.ok(registros.some((linea) => /\[ERROR\].+500 \([\d.]+ ms\)/.test(linea)))
    for (const secreto of ['token-del-query', 'token-del-header', 'clave-del-cuerpo', entorno.JWT_SECRET]) {
        assert.equal(registros.join('\n').includes(secreto), false)
    }
})
