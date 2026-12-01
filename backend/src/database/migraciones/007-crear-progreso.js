export const semillasRelacionadas = ["007-fragmentos-lore.js"]

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("fragmentos_lore", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "codigo": { type: Sequelize.STRING(40), allowNull: false, unique: true },
        "orden": { type: Sequelize.INTEGER, allowNull: false },
        "titulo": { type: Sequelize.STRING(100), allowNull: false },
        "texto": { type: Sequelize.TEXT, allowNull: false },
        "condicion_tipo": { type: Sequelize.STRING(30), allowNull: false },
        "condicion_valor": { type: Sequelize.STRING(40) }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"fragmentos_lore\" ADD CONSTRAINT \"fragmentos_lore_check_1\" CHECK (condicion_tipo IN ('INICIO','PRIMERA_CAPTURA','ZONA','RANGO','LEGENDARIOS','ESPECIE'))", { transaction })
    await qi.createTable("fragmentos_desbloqueados", {
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "fragmento_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "fragmentos_lore", key: "id" } },
        "desbloqueado_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
    await qi.createTable("historial", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "tipo": { type: Sequelize.STRING(30), allowNull: false },
        "descripcion": { type: Sequelize.TEXT, allowNull: false },
        "datos": { type: Sequelize.JSONB, allowNull: false, defaultValue: Sequelize.literal("'{}'::jsonb") },
        "creado_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
    await qi.addIndex('historial', ['personaje_id', { name: 'creado_en', order: 'DESC' }], { name: 'historial_personaje_fecha', transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("historial", { transaction })
    await qi.dropTable("fragmentos_desbloqueados", { transaction })
    await qi.dropTable("fragmentos_lore", { transaction })
}
