import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'

if (process.env.VAELTHYRA_INTEGRACION !== '1') {
    test('integración PostgreSQL: ejecutar npm run test:integracion', { skip: true }, () => {})
} else {
    const url = new URL(process.env.DATABASE_URL)
    assert.equal(url.hostname, '127.0.0.1')
    assert.equal(url.pathname, '/vaelthyra_test', 'La integración exige la base temporal del ejecutor')
    const {
        sequelize, Usuario, Personaje, Especie, Objeto, Zona, ConexionZona, Criatura,
        Inventario, Encuentro, FragmentoLore, Historial, LegendarioResuelto
    } = await import('../src/models/index.js')
    const { ejecutarPendientes, revertirUltima } = await import('../src/database/migrar.js')
    const { calcularEstadisticas } = await import('../src/services/reglas/estadisticas.reglas.js')
    const { default: app } = await import('../src/app.js')
    const fetchOriginal = globalThis.fetch
    const rngOriginal = Math.random

    test('fases 2 a 12: contratos HTTP, reglas y transacciones sobre PostgreSQL real', { timeout: 120000 }, async (t) => {
        let servidor
        let base
        let tokenA
        let tokenB
        let personaje
        let inicial
        const rng = (...valores) => { Math.random = () => valores.length ? valores.shift() : 0 }
        const api = async (ruta, { metodo = 'GET', body, token = tokenA, estado = 200 } = {}) => {
            const respuesta = await fetch(`${base}/api/v1${ruta}`, {
                method: metodo,
                headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
                ...(body === undefined ? {} : { body: JSON.stringify(body) })
            })
            const json = await respuesta.json()
            assert.equal(respuesta.status, estado, `${metodo} ${ruta}: ${JSON.stringify(json)}`)
            return json.datos ?? json
        }
        const encuentroPreparado = async (codigo = 'TERROZ', cambios = {}) => {
            const especie = await Especie.findOne({ where: { codigo } })
            await personaje.reload()
            const estadisticas = calcularEstadisticas(especie, especie.nivelBase)
            return Encuentro.create({
                personajeId: personaje.id, zonaId: personaje.zonaActualId, especieId: especie.id, criaturaElegidaId: inicial.id,
                nivel: especie.nivelBase, ...estadisticas, hpActual: estadisticas.hpMax, ...cambios
            })
        }
        try {
            await t.test('fase 2: migraciones idempotentes, reversión y aplicación posterior', async () => {
                await ejecutarPendientes('migraciones')
                await ejecutarPendientes('migraciones')
                await revertirUltima()
                await ejecutarPendientes('migraciones')
                const [registro] = await sequelize.query("SELECT nombre FROM migraciones_aplicadas WHERE nombre LIKE 'migraciones/%'")
                assert.equal(registro.length, 9)
            })
            await t.test('fase 3: semillas idempotentes y asociaciones de zonas', async () => {
                await ejecutarPendientes('semillas')
                await ejecutarPendientes('semillas')
                assert.deepEqual(await Promise.all([Objeto.count(), Especie.count(), Zona.count(), ConexionZona.count(), FragmentoLore.count()]), [8, 28, 10, 18, 7])
                const aldea = await Zona.findOne({ where: { codigo: 'ALDEA_LUMYR' }, include: [{ model: Zona, as: 'destinos' }] })
                assert.deepEqual(aldea.destinos.map((zona) => zona.codigo), ['SENDERO_SUSURROS'])
                await revertirUltima()
                await ejecutarPendientes('migraciones')
                await ejecutarPendientes('semillas')
                assert.equal(await FragmentoLore.count(), 7)
            })
            servidor = app.listen(0, '127.0.0.1')
            await once(servidor, 'listening')
            base = `http://127.0.0.1:${servidor.address().port}`
            // La indisponibilidad externa no debe impedir explorar.
            globalThis.fetch = async (destino, opciones) => {
                if (String(destino).startsWith('https://api.open-meteo.com/')) throw new Error('Open-Meteo caído para la prueba')
                return fetchOriginal(destino, opciones)
            }
            await t.test('fase 4: registro, bcrypt, duplicados, JWT, credenciales y pertenencia', async () => {
                const registro = await api('/usuarios', { metodo: 'POST', token: null, estado: 201, body: { email: '  A@EJEMPLO.COM ', password: 'clave-segura-123' } })
                assert.deepEqual(Object.keys(registro.usuario).sort(), ['email', 'id'])
                assert.equal(registro.usuario.email, 'a@ejemplo.com')
                const usuario = await Usuario.findByPk(registro.usuario.id)
                assert.match(usuario.passwordHash, /^\$2[ab]\$10\$/)
                await api('/usuarios', { metodo: 'POST', estado: 409, body: { email: 'a@ejemplo.com', password: 'clave-segura-123' } })
                const incorrectas = await api('/sesiones', { metodo: 'POST', estado: 401, body: { email: 'a@ejemplo.com', password: 'clave-incorrecta' } })
                const inexistente = await api('/sesiones', { metodo: 'POST', estado: 401, body: { email: 'nadie@ejemplo.com', password: 'clave-incorrecta' } })
                assert.equal(incorrectas.mensaje, inexistente.mensaje)
                tokenA = (await api('/sesiones', { metodo: 'POST', body: { email: 'a@ejemplo.com', password: 'clave-segura-123' } })).token
                await api('/usuarios', { metodo: 'POST', estado: 201, body: { email: 'b@ejemplo.com', password: 'clave-segura-123' } })
                tokenB = (await api('/sesiones', { metodo: 'POST', body: { email: 'b@ejemplo.com', password: 'clave-segura-123' } })).token
                await api('/zonas', { token: null, estado: 401 })
                await api('/zonas', { token: 'token-invalido', estado: 401 })
                const jwt = (await import('jsonwebtoken')).default
                const vencido = jwt.sign({ sub: usuario.id }, process.env.JWT_SECRET, { expiresIn: -1 })
                await api('/zonas', { token: vencido, estado: 401 })
            })
            await t.test('fase 5: catálogo filtrado y creación atómica de un personaje por usuario', async () => {
                assert.equal((await api('/especies?inicial=true', { token: null })).especies.length, 4)
                assert.ok((await api('/especies?elemento=ASCUA')).especies.every((e) => e.elemento === 'ASCUA'))
                assert.ok((await api('/objetos?tipo=CURACION&enVenta=true')).objetos.every((o) => o.tipo === 'CURACION'))
                await api('/personajes/actual', { estado: 404 })
                await api('/personajes', { metodo: 'POST', estado: 400, body: { nombre: 'Custodio', especieInicial: 'ASCUALAR', esquirlas: 999 } })
                await api('/personajes', { metodo: 'POST', estado: 422, body: { nombre: 'Custodio', especieInicial: 'NYXVAEL' } })
                assert.equal(await Personaje.count(), 0)
                const creado = await api('/personajes', { metodo: 'POST', estado: 201, body: { nombre: '  Custodio Azul  ', especieInicial: 'ASCUALAR' } })
                assert.equal(creado.personaje.nombre, 'Custodio Azul')
                assert.equal(creado.personaje.esquirlas, 200)
                assert.equal(Object.hasOwn(creado.personaje, 'usuarioId'), false)
                await api('/personajes', { metodo: 'POST', estado: 409, body: { nombre: 'Otro', especieInicial: 'TERROZ' } })
                await api('/personajes', { metodo: 'POST', token: tokenB, estado: 201, body: { nombre: 'Otro Custodio', especieInicial: 'TERROZ' } })
                personaje = await Personaje.findByPk(creado.personaje.id)
                inicial = (await api('/criaturas')).criaturas[0]
                assert.deepEqual([inicial.nivel, inicial.hpMax, inicial.ataque, inicial.defensa], [5, 35, 9, 7])
                await api(`/criaturas/${inicial.id}`, { token: tokenB, estado: 404 })
                await api(`/criaturas/${inicial.id}`, { metodo: 'DELETE', estado: 422 })
                assert.equal((await api('/personajes/actual/fragmentos')).fragmentos.length, 1)
            })
            await t.test('fase 7: conexiones, requisitos, ubicación y punto de reaparición', async () => {
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', estado: 422, body: { zona: 'PRADERA_ASCUAS' } })
                await api('/personajes/actual/punto-reaparicion', { metodo: 'PUT' })
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona: 'SENDERO_SUSURROS' } })
                await api('/personajes/actual/punto-reaparicion', { metodo: 'PUT', estado: 422 })
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona: 'ESPESURA_ARCANA' } })
                const ubicacion = await api('/personajes/actual/ubicacion')
                assert.ok(ubicacion.destinos.some((d) => d.codigo === 'GRUTA_ECO_ETERNO' && !d.desbloqueada && d.motivo.includes('3 especies')))
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', estado: 422, body: { zona: 'GRUTA_ECO_ETERNO' } })
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona: 'SENDERO_SUSURROS' } })
            })
            let encuentro
            await t.test('fases 8 y 12: explorar con clima caído, eventos y bloqueo de encuentro activo', async () => {
                rng(0)
                assert.equal((await api('/exploraciones', { metodo: 'POST', estado: 201 })).resultado, 'NADA')
                rng(0.95, 0)
                assert.equal((await api('/exploraciones', { metodo: 'POST', estado: 201 })).resultado, 'OBJETO')
                rng(0.4, 0)
                const exploracion = await api('/exploraciones', { metodo: 'POST', estado: 201 })
                encuentro = exploracion.encuentro
                assert.equal(exploracion.resultado, 'CRIATURA')
                await api('/exploraciones', { metodo: 'POST', estado: 409 })
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', estado: 409, body: { zona: 'ALDEA_LUMYR' } })
                assert.equal((await api('/encuentros/activo')).encuentro.id, encuentro.id)
                assert.equal((await api('/clima')).fuente, 'neutro')
                await api(`/encuentros/${encuentro.id}/ataques`, { metodo: 'POST', token: tokenB, estado: 404, body: { turno: 1 } })
            })
            await t.test('fase 9: dos peticiones del mismo turno producen una acción y un conflicto', async () => {
                const ruta = `/encuentros/${encuentro.id}`
                assert.equal((await api('/encuentros/activo')).encuentro.necesitaElegir, true)
                await api(`${ruta}/ataques`, { metodo: 'POST', estado: 409, body: { turno: 1 } })
                const ajena = (await api('/criaturas', { token: tokenB })).criaturas[0]
                await api(`${ruta}/elecciones`, { metodo: 'POST', estado: 404, body: { turno: 1, criaturaId: ajena.id } })
                const elegido = await api(`${ruta}/elecciones`, { metodo: 'POST', body: { turno: 1, criaturaId: inicial.id } })
                assert.equal(elegido.encuentro.criaturaActiva.id, inicial.id)
                assert.equal(elegido.encuentro.criaturaActiva.ataque, inicial.ataque)
                assert.equal(elegido.encuentro.criaturaActiva.defensa, inicial.defensa)
                assert.ok(elegido.encuentro.salvaje.ataque > 0 && elegido.encuentro.salvaje.defensa > 0)
                await api(`${ruta}/elecciones`, { metodo: 'POST', estado: 409, body: { turno: 1, criaturaId: inicial.id } })
                rng(0)
                const actuar = () => fetch(`${base}/api/v1/encuentros/${encuentro.id}/ataques`, {
                    method: 'POST', headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' }, body: '{"turno":1}'
                })
                const respuestas = await Promise.all([actuar(), actuar()])
                assert.deepEqual(respuestas.map((r) => r.status).sort(), [200, 409])
                const actual = await Encuentro.findByPk(encuentro.id)
                assert.equal(actual.turno, 2)
                assert.ok(actual.hpActual < encuentro.salvaje.hpActual)
            })
            await t.test('fase 10: defensa y captura de un solo intento tras la victoria', async () => {
                const antes = await Encuentro.findByPk(encuentro.id)
                await api(`/encuentros/${encuentro.id}/capturas`, { metodo: 'POST', estado: 409, body: { turno: 2, objeto: 'SELLO_RUNICO' } })
                rng(0.99)
                const defensa = await api(`/encuentros/${encuentro.id}/defensas`, { metodo: 'POST', body: { turno: 2 } })
                assert.deepEqual(defensa.acciones, { propia: 'DEFENSA', salvaje: 'DEFENSA', ataqueSalvaje: false })
                await antes.update({ hpActual: 1 })
                rng(0)
                const victoria = await api(`/encuentros/${encuentro.id}/ataques`, { metodo: 'POST', body: { turno: 3 } })
                assert.equal(victoria.resultado, 'VICTORIA')
                assert.equal(victoria.acciones.ataqueSalvaje, false)
                assert.equal((await api('/encuentros/activo')).encuentro.puedeCapturar, true)
                const captura = await api(`/encuentros/${encuentro.id}/capturas`, { metodo: 'POST', body: { turno: 4, objeto: 'SELLO_RUNICO' } })
                assert.equal(captura.resultado, 'CAPTURADA')
                const capturada = (await api('/criaturas')).criaturas.find((c) => c.id !== inicial.id)
                assert.equal(capturada.hpActual, 1)
                await api(`/encuentros/${encuentro.id}/capturas`, { metodo: 'POST', estado: 409, body: { turno: 4, objeto: 'SELLO_RUNICO' } })
                assert.ok((await api('/personajes/actual/fragmentos')).fragmentos.some((f) => f.codigo === 'RUNA_RESPONDE'))
            })
            await t.test('fase 11: compra concurrente sin saldo negativo y rollback ante un fallo de historial', async () => {
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona: 'ALDEA_LUMYR' } })
                await personaje.update({ esquirlas: 50 })
                const comprar = () => fetch(`${base}/api/v1/compras`, {
                    method: 'POST', headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ objeto: 'SELLO_RUNICO', cantidad: 1 })
                })
                assert.deepEqual((await Promise.all([comprar(), comprar()])).map((r) => r.status).sort(), [201, 422])
                assert.equal((await personaje.reload()).esquirlas, 0)
                await personaje.update({ esquirlas: 200 })
                const objeto = await Objeto.findOne({ where: { codigo: 'SELLO_RUNICO' } })
                const inventario = await Inventario.findOne({ where: { personajeId: personaje.id, objetoId: objeto.id } })
                const cantidad = inventario.cantidad
                const crearOriginal = Historial.create
                Historial.create = async () => { throw new Error('Fallo provocado al guardar historial') }
                try { await api('/compras', { metodo: 'POST', estado: 500, body: { objeto: 'SELLO_RUNICO', cantidad: 1 } }) }
                finally { Historial.create = crearOriginal }
                assert.equal((await personaje.reload()).esquirlas, 200)
                assert.equal((await inventario.reload()).cantidad, cantidad)
                await api('/exploraciones', { metodo: 'POST', estado: 422 })
            })
            await t.test('fases 10 y 11: equipo lleno envía al depósito; intercambio y autorización', async () => {
                const especie = await Especie.findOne({ where: { codigo: 'ASCUALAR' } })
                for (let posicion = 3; posicion <= 6; posicion += 1) {
                    const stats = calcularEstadisticas(especie, 5)
                    await Criatura.create({ personajeId: personaje.id, especieId: especie.id, nivel: 5, ...stats, hpActual: stats.hpMax, ubicacion: 'EQUIPO', posicion })
                }
                const salvaje = await encuentroPreparado('TERROZ', { hpActual: 0 })
                rng(0)
                await api(`/encuentros/${salvaje.id}/capturas`, { metodo: 'POST', body: { turno: 1, objeto: 'SELLO_RUNICO' } })
                const deposito = (await api('/criaturas?ubicacion=DEPOSITO')).criaturas
                assert.equal(deposito.length, 1)
                assert.equal((await api('/criaturas?ubicacion=EQUIPO')).criaturas.length, 6)
                const [original] = deposito
                const guardada = await Criatura.findByPk(original.id)
                await guardada.update({ experiencia: 13, apodo: 'Mi Terroz' })
                const repetida = await encuentroPreparado('TERROZ', { hpActual: 0 })
                rng(0)
                const captura = await api(`/encuentros/${repetida.id}/capturas`, {
                    metodo: 'POST', body: { turno: 1, objeto: 'SELLO_RUNICO' }
                })
                assert.equal(captura.resultado, 'CAPTURADA')
                assert.match(captura.eventos.join(' '), new RegExp(`Mi Terroz.*nivel ${original.nivel + 1}`))
                const { criaturas: mejoradas } = await api('/criaturas?ubicacion=DEPOSITO')
                assert.equal(mejoradas.length, 1)
                const [mejorada] = mejoradas
                const especieTerroz = await Especie.findByPk(guardada.especieId)
                const { hpMax, ataque, defensa } = calcularEstadisticas(especieTerroz, original.nivel + 1)
                assert.deepEqual([mejorada.id, mejorada.nivel, mejorada.experiencia, mejorada.apodo, mejorada.hpMax, mejorada.ataque, mejorada.defensa],
                    [original.id, original.nivel + 1, 13, 'Mi Terroz', hpMax, ataque, defensa])
                await api(`/encuentros/${repetida.id}/capturas`, {
                    metodo: 'POST', estado: 409, body: { turno: 1, objeto: 'SELLO_RUNICO' }
                })
                const seleccion = await encuentroPreparado('TERROZ', { criaturaElegidaId: null })
                const elegida = await api(`/encuentros/${seleccion.id}/elecciones`, {
                    metodo: 'POST', body: { turno: 1, criaturaId: deposito[0].id }
                })
                assert.equal(elegida.encuentro.criaturaActiva.id, deposito[0].id)
                rng(0)
                await api(`/encuentros/${seleccion.id}/huidas`, { metodo: 'POST', body: { turno: 1 } })
                await api(`/criaturas/${inicial.id}`, { metodo: 'PUT', body: { apodo: '  Mi Ascua  ', posicion: 2 } })
                const intercambiada = (await api(`/criaturas/${inicial.id}`)).criatura
                assert.equal(intercambiada.apodo, 'Mi Ascua')
                assert.equal(intercambiada.posicion, 2)
                assert.equal(await Criatura.count({ where: { personajeId: personaje.id, posicion: 1 } }), 1)
                await api(`/criaturas/${inicial.id}`, { metodo: 'PUT', token: tokenB, estado: 404, body: { apodo: 'Robada' } })
                await api(`/criaturas/${inicial.id}`, { metodo: 'DELETE', token: tokenB, estado: 404 })
                await api(`/criaturas/${deposito[0].id}`, { metodo: 'DELETE' })
                assert.equal((await api('/criaturas?ubicacion=DEPOSITO')).criaturas.length, 0)
            })
            await t.test('fase 11: traslados entre equipo y depósito y curación con objetos fuera del combate', async () => {
                await api(`/criaturas/${inicial.id}`, { metodo: 'PUT', body: { ubicacion: 'DEPOSITO' } })
                assert.equal((await api('/criaturas?ubicacion=EQUIPO')).criaturas.length, 5)
                await api(`/criaturas/${inicial.id}`, { metodo: 'PUT', body: { ubicacion: 'EQUIPO' } })
                assert.equal((await api('/criaturas?ubicacion=EQUIPO')).criaturas.length, 6)
                const criatura = await Criatura.findByPk(inicial.id)
                await criatura.update({ hpActual: 1 })
                const curada = await api(`/criaturas/${inicial.id}/curaciones`, {
                    metodo: 'POST', body: { objeto: 'ESENCIA_SANACION' }
                })
                assert.equal(curada.criatura.hpActual, Math.min(criatura.hpMax, 26))
                await criatura.update({ hpActual: 0 })
                await api(`/criaturas/${inicial.id}/curaciones`, { metodo: 'POST', estado: 422, body: { objeto: 'ESENCIA_SANACION' } })
                await api('/curaciones', { metodo: 'POST', estado: 201 })
            })
            await t.test('fase 11: objetos clave únicos y cantidades de compra validadas', async () => {
                await personaje.update({ esquirlas: 800 })
                await api('/compras', { metodo: 'POST', estado: 201, body: { objeto: 'AMULETO_CORRIENTE', cantidad: 1 } })
                await api('/compras', { metodo: 'POST', estado: 422, body: { objeto: 'AMULETO_CORRIENTE', cantidad: 1 } })
                await api('/compras', { metodo: 'POST', estado: 400, body: { objeto: 'SELLO_RUNICO', cantidad: 0 } })
                assert.equal((await personaje.reload()).esquirlas, 400)
            })
            await t.test('fase 9: curación, huida garantizada y reaparición sin perder criaturas', async () => {
                await api('/curaciones', { metodo: 'POST', estado: 201 })
                const activa = await Criatura.findOne({ where: { personajeId: personaje.id, posicion: 1 } })
                await activa.update({ hpActual: activa.hpMax - 10 })
                const combate = await encuentroPreparado('TERROZ', { ataque: 1, criaturaElegidaId: activa.id })
                rng(0)
                const curacion = await api(`/encuentros/${combate.id}/curaciones`, { metodo: 'POST', body: { turno: 1, objeto: 'ESENCIA_SANACION' } })
                assert.equal(curacion.resultado, 'CONTINUA')
                assert.ok((await activa.reload()).hpActual > activa.hpMax - 10)
                rng(0.99, 0.99)
                const hpAntesDeHuir = activa.hpActual
                const huida = await api(`/encuentros/${combate.id}/huidas`, { metodo: 'POST', body: { turno: 2 } })
                assert.equal(huida.resultado, 'HUIDA')
                assert.equal(huida.acciones.ataqueSalvaje, false)
                assert.equal((await activa.reload()).hpActual, hpAntesDeHuir)

                const legendario = await encuentroPreparado('NYXVAEL', { criaturaElegidaId: null })
                rng(0.99, 0.99)
                const huidaSinElegir = await api(`/encuentros/${legendario.id}/huidas`, { metodo: 'POST', body: { turno: 1 } })
                assert.equal(huidaSinElegir.resultado, 'HUIDA')
                assert.equal(huidaSinElegir.acciones.ataqueSalvaje, false)
                await api('/encuentros/activo', { estado: 404 })
                const cantidad = await Criatura.count({ where: { personajeId: personaje.id } })
                await Criatura.update({ hpActual: 0 }, { where: { personajeId: personaje.id } })
                await activa.update({ hpActual: 1 })
                await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona: 'SENDERO_SUSURROS' } })
                const mortal = await encuentroPreparado('TERROZ', { ataque: 100000, hpMax: 100000, hpActual: 100000, defensa: 100000, criaturaElegidaId: activa.id })
                rng(0)
                assert.equal((await api(`/encuentros/${mortal.id}/ataques`, { metodo: 'POST', body: { turno: 1 } })).resultado, 'DERROTA')
                const regreso = (await api('/personajes/actual')).personaje
                assert.equal(regreso.zonaActual.codigo, 'ALDEA_LUMYR')
                assert.equal(regreso.vitalidad, 25)
                assert.equal(await Criatura.count({ where: { personajeId: personaje.id } }), cantidad)
                await api('/curaciones', { metodo: 'POST', estado: 201 })
                assert.ok((await api('/criaturas')).criaturas.every((c) => c.hpActual === c.hpMax))
            })
            await t.test('fase 10: sin sello no hay captura ni avance, y un fallo intermedio revierte el consumo', async () => {
                const combate = await encuentroPreparado('TERROZ', { hpActual: 0 })
                await api(`/encuentros/${combate.id}/capturas`, { metodo: 'POST', estado: 422, body: { turno: 1, objeto: 'AMULETO_CORRIENTE' } })
                assert.equal((await combate.reload()).turno, 1)
                const objeto = await Objeto.findOne({ where: { codigo: 'SELLO_RUNICO' } })
                const inventario = await Inventario.findOne({ where: { personajeId: personaje.id, objetoId: objeto.id } })
                const cantidad = inventario.cantidad
                const crearOriginal = Criatura.create
                Criatura.create = async () => { throw new Error('Fallo provocado al guardar captura') }
                rng(0)
                try { await api(`/encuentros/${combate.id}/capturas`, { metodo: 'POST', estado: 500, body: { turno: 1, objeto: 'SELLO_RUNICO' } }) }
                finally { Criatura.create = crearOriginal }
                assert.equal((await inventario.reload()).cantidad, cantidad)
                assert.equal((await combate.reload()).turno, 1)
                rng(0)
                await api(`/encuentros/${combate.id}/cierres`, { metodo: 'POST', body: { turno: 1 } })
            })
            await t.test('fase 11: victoria, niveles, rangos, legendarios y siete fragmentos de lore', async () => {
                for (const codigo of ['IGNIS_RAIZ', 'VENTACORR', 'VELARION']) {
                    const combate = await encuentroPreparado(codigo, { hpActual: 1, nivel: 50 })
                    rng(0)
                    const victoria = await api(`/encuentros/${combate.id}/ataques`, { metodo: 'POST', body: { turno: 1 } })
                    assert.equal(victoria.resultado, 'VICTORIA')
                    assert.equal(victoria.recompensas.esquirlas, 500)
                    await api(`/encuentros/${combate.id}/cierres`, { metodo: 'POST', body: { turno: 2 } })
                }
                assert.equal(await LegendarioResuelto.count({ where: { personajeId: personaje.id } }), 3)
                assert.ok((await api('/zonas')).zonas.some((z) => z.codigo === 'CORAZON_VELO' && z.desbloqueada))
                // La especie TERROZ capturada sigue contando aunque se liberó del depósito.
                for (const zona of ['SENDERO_SUSURROS', 'ESPESURA_ARCANA', 'FORJALLAMA', 'ESPESURA_ARCANA', 'GRUTA_ECO_ETERNO', 'CORAZON_VELO']) {
                    await api('/personajes/actual/ubicacion', { metodo: 'PUT', body: { zona } })
                }
                const final = await encuentroPreparado('NYXVAEL', { hpActual: 1 })
                rng(0)
                await api(`/encuentros/${final.id}/ataques`, { metodo: 'POST', body: { turno: 1 } })
                await api(`/encuentros/${final.id}/cierres`, { metodo: 'POST', body: { turno: 2 } })
                assert.equal((await api('/personajes/actual/fragmentos')).fragmentos.length, 7)
                rng(0.5)
                assert.equal((await api('/exploraciones', { metodo: 'POST', estado: 201 })).resultado, 'NADA')
                const historial = await api('/personajes/actual/historial?limite=5')
                assert.equal(historial.registros.length, 5)
                assert.ok(historial.total > 5)
                assert.ok((await api('/personajes/actual/historial?tipo=RANGO')).registros.length > 0)
                await api('/personajes/actual/historial?limite=51', { estado: 400 })
            })
            await t.test('las copias antiguas se convierten en niveles una sola vez y se pueden restaurar', async () => {
                await revertirUltima()
                const especie = await Especie.findOne({ where: { codigo: 'ASCUALAR' } })
                const where = { personajeId: personaje.id, especieId: especie.id }
                const originales = await Criatura.findAll({ where, order: [['nivel', 'DESC'], ['id', 'ASC']] })
                const [principal, copia] = originales
                assert.ok(originales.length > 1)
                const pendiente = await encuentroPreparado('TERROZ', { criaturaElegidaId: copia.id })
                await ejecutarPendientes('migraciones')
                await ejecutarPendientes('migraciones')
                const nuevoNivel = principal.nivel + originales.length - 1
                const actualizadas = await Criatura.findAll({ where })
                assert.equal(actualizadas.length, 1)
                const [mejorada] = actualizadas
                assert.equal(mejorada.id, principal.id)
                assert.equal(mejorada.nivel, nuevoNivel)
                assert.equal(mejorada.apodo, principal.apodo)
                assert.equal(mejorada.experiencia, principal.experiencia)
                assert.equal(mejorada.ubicacion, 'EQUIPO')
                assert.equal((await pendiente.reload()).criaturaElegidaId, principal.id)
                assert.deepEqual({ ataque: mejorada.ataque, defensa: mejorada.defensa, hpMax: mejorada.hpMax },
                    calcularEstadisticas(especie, nuevoNivel))
                await revertirUltima()
                const restauradas = await Criatura.findAll({ where, order: [['nivel', 'DESC'], ['id', 'ASC']] })
                assert.deepEqual(restauradas.map(c => c.toJSON()), originales.map(c => c.toJSON()))
                assert.equal((await pendiente.reload()).criaturaElegidaId, copia.id)
            })
        } finally {
            Math.random = rngOriginal
            globalThis.fetch = fetchOriginal
            if (servidor) await new Promise((resolve) => servidor.close(resolve))
            await sequelize.close()
        }
    })
}
