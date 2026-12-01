import { entorno } from './config/entorno.js'
import { logger } from './utils/logger.js'
import app from './app.js'
import { sequelize } from './config/db.js'
import { setTimeout } from 'node:timers/promises'

async function iniciar() {
    for (let intento = 1; intento <= 10; intento += 1) {
        try {
            await sequelize.authenticate()
            const servidor = app.listen(entorno.PORT, () => logger.info(`API escuchando en el puerto ${entorno.PORT}`))
            servidor.on('error', async (error) => {
                logger.error('No fue posible abrir el servidor', { error })
                await sequelize.close()
                process.exitCode = 1
            })
            for (const senal of ['SIGINT', 'SIGTERM']) {
                process.once(senal, () => servidor.close(async () => { await sequelize.close() }))
            }
            return
        } catch (error) {
            logger.warn('Conexión a PostgreSQL pendiente', { intento })
            if (intento === 10) throw error
            await setTimeout(3000)
        }
    }
}

iniciar().catch(async (error) => {
    logger.error('No fue posible iniciar la API', { error })
    await sequelize.close()
    process.exitCode = 1
})
