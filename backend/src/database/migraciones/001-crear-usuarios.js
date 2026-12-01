export const semillasRelacionadas = []

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("usuarios", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "email": { type: Sequelize.STRING(120), allowNull: false, unique: true },
        "password_hash": { type: Sequelize.STRING(100), allowNull: false },
        "creado_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("usuarios", { transaction })
}
