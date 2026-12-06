import { estadisticasAlNivel } from '../../services/reglas/progreso.reglas.js'

async function bloquearPartidas(qi, transaction) {
    // Conserva el orden de bloqueo de las operaciones del juego.
    await qi.sequelize.query('LOCK TABLE personajes, criaturas, encuentros IN EXCLUSIVE MODE', { transaction })
}

export async function up({ qi, transaction }) {
    await bloquearPartidas(qi, transaction)
    const consultar = (sql, bind) => qi.sequelize.query(sql, { bind, transaction })
    await consultar(`CREATE TABLE conversion_criaturas_009 (
        criatura_id integer PRIMARY KEY,
        originales jsonb NOT NULL,
        mejorada jsonb NOT NULL,
        elecciones jsonb NOT NULL
    )`)
    const [grupos] = await consultar(`
        SELECT jsonb_agg(to_jsonb(c) ORDER BY c.nivel DESC, c.id) AS originales,
               e.nivel_base, e.hp_base, e.ataque_base, e.defensa_base
        FROM criaturas c JOIN especies e ON e.id = c.especie_id
        GROUP BY c.personaje_id, e.id HAVING COUNT(*) > 1
    `)
    for (const grupo of grupos) {
        const [principal, ...copias] = grupo.originales
        const equipo = grupo.originales.find(c => c.ubicacion === 'EQUIPO')
        const nivel = principal.nivel + copias.length
        const stats = estadisticasAlNivel({ hpMax: principal.hp_max, hpActual: principal.hp_actual }, {
            nivelBase: grupo.nivel_base, hpBase: grupo.hp_base,
            ataqueBase: grupo.ataque_base, defensaBase: grupo.defensa_base
        }, nivel)
        const ids = copias.map(c => c.id)
        const [elecciones] = await consultar(`
            SELECT id, criatura_elegida_id FROM encuentros WHERE criatura_elegida_id = ANY($1::integer[])
        `, [ids])
        await consultar(`
            UPDATE encuentros SET criatura_elegida_id = $1 WHERE criatura_elegida_id = ANY($2::integer[])
        `, [principal.id, ids])
        await consultar('DELETE FROM criaturas WHERE id = ANY($1::integer[])', [ids])
        const [filas] = await consultar(`
            UPDATE criaturas c SET nivel = $2, hp_max = $3, hp_actual = $4, ataque = $5,
                defensa = $6, ubicacion = $7, posicion = $8
            WHERE id = $1 RETURNING to_jsonb(c) AS mejorada
        `, [principal.id, nivel, stats.hpMax, stats.hpActual, stats.ataque, stats.defensa,
            equipo ? 'EQUIPO' : principal.ubicacion, equipo?.posicion ?? principal.posicion])
        await consultar(`
            INSERT INTO conversion_criaturas_009 (criatura_id, originales, mejorada, elecciones)
            VALUES ($1, $2::jsonb, $3::jsonb, $4::jsonb)
        `, [principal.id, JSON.stringify(grupo.originales), JSON.stringify(filas[0].mejorada), JSON.stringify(elecciones)])
    }
}

export async function down({ qi, transaction }) {
    await bloquearPartidas(qi, transaction)
    const consultar = (sql, bind) => qi.sequelize.query(sql, { bind, transaction })
    const [cambios] = await consultar(`
        SELECT a.*, COALESCE(to_jsonb(c) = a.mejorada, false) AS intacta
        FROM conversion_criaturas_009 a LEFT JOIN criaturas c ON c.id = a.criatura_id
    `)
    if (cambios.some(c => !c.intacta)) {
        throw new Error('La partida avanzó después de convertir las copias. Se conserva el respaldo de las criaturas.')
    }
    for (const cambio of cambios) {
        const [principal, ...copias] = cambio.originales
        await qi.bulkUpdate('criaturas', principal, { id: principal.id }, { transaction })
        await qi.bulkInsert('criaturas', copias, { transaction })
        for (const eleccion of cambio.elecciones) {
            await consultar(`
                UPDATE encuentros SET criatura_elegida_id = $1 WHERE id = $2 AND criatura_elegida_id = $3
            `, [eleccion.criatura_elegida_id, eleccion.id, principal.id])
        }
    }
    await qi.dropTable('conversion_criaturas_009', { transaction })
}
