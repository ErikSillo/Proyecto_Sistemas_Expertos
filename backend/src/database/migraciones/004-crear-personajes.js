export const semillasRelacionadas = []

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("personajes", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "usuario_id": { type: Sequelize.INTEGER, allowNull: false, unique: true, references: { model: "usuarios", key: "id" }, onDelete: "CASCADE" },
        "nombre": { type: Sequelize.STRING(40), allowNull: false },
        "zona_actual_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "zonas", key: "id" } },
        "punto_reaparicion_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "zonas", key: "id" } },
        "esquirlas": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 200 },
        "nivel": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
        "experiencia": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "vitalidad": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 100 },
        "vitalidad_max": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 100 },
        "creado_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_1\" CHECK (esquirlas >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_2\" CHECK (nivel >= 1)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_3\" CHECK (experiencia >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_4\" CHECK (vitalidad >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_5\" CHECK (vitalidad_max > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"personajes\" ADD CONSTRAINT \"personajes_check_6\" CHECK (vitalidad <= vitalidad_max)", { transaction })
    await qi.createTable("inventario", {
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "objeto_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "objetos", key: "id" } },
        "cantidad": { type: Sequelize.INTEGER, allowNull: false }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"inventario\" ADD CONSTRAINT \"inventario_check_1\" CHECK (cantidad >= 0)", { transaction })
    await qi.createTable("zonas_desbloqueadas", {
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "zona_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "zonas", key: "id" } },
        "desbloqueada_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("zonas_desbloqueadas", { transaction })
    await qi.dropTable("inventario", { transaction })
    await qi.dropTable("personajes", { transaction })
}
