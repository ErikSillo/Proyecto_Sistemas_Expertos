import { especies } from '../datosSemilla.js'

export async function up({ qi, transaction }) {
    await qi.bulkInsert('especies', especies, { transaction })
}
