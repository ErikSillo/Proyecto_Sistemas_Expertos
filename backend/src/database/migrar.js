import { readdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { Sequelize } from 'sequelize'
import { sequelize } from '../config/db.js'
import { logger } from '../utils/logger.js'

const carpeta = (nombre) => path.join(path.dirname(fileURLToPath(import.meta.url)), nombre)
const cargar = (nombre) => import(pathToFileURL(carpeta(nombre)).href)

async function prepararRegistro() {
    await sequelize.query(`CREATE TABLE IF NOT EXISTS migraciones_aplicadas (
        nombre VARCHAR(200) PRIMARY KEY, aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now())`)
}

export async function ejecutarPendientes(nombreCarpeta) {
    if (!['migraciones', 'semillas'].includes(nombreCarpeta)) throw new Error('Orden de base de datos inválida')
    await prepararRegistro()
    const archivos = (await readdir(carpeta(nombreCarpeta))).filter((nombre) => nombre.endsWith('.js')).sort()
    for (const archivo of archivos) {
        const nombre = `${nombreCarpeta}/${archivo}`
        await sequelize.transaction(async (transaction) => {
            // Serializa los ejecutores y vuelve a comprobar dentro de la transacción.
            await sequelize.query('SELECT pg_advisory_xact_lock(3052026)', { transaction })
            const [filas] = await sequelize.query('SELECT nombre FROM migraciones_aplicadas WHERE nombre = $1', {
                bind: [nombre], transaction
            })
            if (filas.length) return
            const modulo = await cargar(nombre)
            await modulo.up({ qi: sequelize.getQueryInterface(), Sequelize, transaction })
            await sequelize.query('INSERT INTO migraciones_aplicadas (nombre) VALUES ($1)', { bind: [nombre], transaction })
            logger.info(`Aplicada ${nombre}`)
        })
    }
}

export async function revertirUltima() {
    await prepararRegistro()
    await sequelize.transaction(async (transaction) => {
        await sequelize.query('SELECT pg_advisory_xact_lock(3052026)', { transaction })
        const [filas] = await sequelize.query(
            "SELECT nombre FROM migraciones_aplicadas WHERE nombre LIKE 'migraciones/%' ORDER BY nombre DESC LIMIT 1",
            { transaction }
        )
        if (!filas.length) return logger.info('No hay migraciones para revertir')
        const { nombre } = filas[0]
        const modulo = await cargar(nombre)
        await modulo.down({ qi: sequelize.getQueryInterface(), Sequelize, transaction })
        for (const semilla of modulo.semillasRelacionadas ?? []) {
            await sequelize.query('DELETE FROM migraciones_aplicadas WHERE nombre = $1', {
                bind: [`semillas/${semilla}`], transaction
            })
        }
        await sequelize.query('DELETE FROM migraciones_aplicadas WHERE nombre = $1', { bind: [nombre], transaction })
        logger.info(`Revertida ${nombre}`)
    })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        const orden = process.argv[2] ?? 'migraciones'
        if (orden === 'revertir') await revertirUltima()
        else await ejecutarPendientes(orden)
    } catch (error) {
        logger.error('No fue posible preparar la base de datos', { error })
        process.exitCode = 1
    } finally {
        await sequelize.close()
    }
}
