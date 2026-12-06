export const semillasRelacionadas = []

export async function up({ qi, Sequelize, transaction }) {
    await qi.addColumn('encuentros', 'criatura_elegida_id', {
        type: Sequelize.INTEGER,
        references: { model: 'criaturas', key: 'id' },
        onDelete: 'SET NULL'
    }, { transaction })
}

export async function down({ qi, transaction }) {
    await qi.sequelize.query("UPDATE encuentros SET estado = 'VICTORIA', finalizado_en = NOW() WHERE estado = 'ACTIVO' AND hp_actual = 0", { transaction })
    await qi.removeColumn('encuentros', 'criatura_elegida_id', { transaction })
}
