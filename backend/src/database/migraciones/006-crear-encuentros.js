export const semillasRelacionadas = []

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("encuentros", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "zona_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "zonas", key: "id" } },
        "especie_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "especies", key: "id" } },
        "nivel": { type: Sequelize.INTEGER, allowNull: false },
        "hp_max": { type: Sequelize.INTEGER, allowNull: false },
        "hp_actual": { type: Sequelize.INTEGER, allowNull: false },
        "ataque": { type: Sequelize.INTEGER, allowNull: false },
        "defensa": { type: Sequelize.INTEGER, allowNull: false },
        "estado": { type: Sequelize.STRING(12), allowNull: false, defaultValue: 'ACTIVO' },
        "turno": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
        "creado_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") },
        "finalizado_en": { type: Sequelize.DATE }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"encuentros\" ADD CONSTRAINT \"encuentros_check_1\" CHECK (hp_actual >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"encuentros\" ADD CONSTRAINT \"encuentros_check_2\" CHECK (estado IN ('ACTIVO','VICTORIA','DERROTA','CAPTURADA','HUIDA'))", { transaction })
    await qi.addIndex('encuentros', ['personaje_id'], { unique: true, name: 'encuentros_un_activo', where: { estado: 'ACTIVO' }, transaction })
    await qi.createTable("legendarios_resueltos", {
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "especie_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "especies", key: "id" } },
        "resultado": { type: Sequelize.STRING(12), allowNull: false },
        "resuelto_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"legendarios_resueltos\" ADD CONSTRAINT \"legendarios_resueltos_check_1\" CHECK (resultado IN ('CAPTURADO','DERROTADO'))", { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("legendarios_resueltos", { transaction })
    await qi.dropTable("encuentros", { transaction })
}
