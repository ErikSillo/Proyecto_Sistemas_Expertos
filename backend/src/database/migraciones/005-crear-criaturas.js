export const semillasRelacionadas = []

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("criaturas", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "personaje_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "personajes", key: "id" }, onDelete: "CASCADE" },
        "especie_id": { type: Sequelize.INTEGER, allowNull: false, references: { model: "especies", key: "id" } },
        "apodo": { type: Sequelize.STRING(40) },
        "nivel": { type: Sequelize.INTEGER, allowNull: false },
        "experiencia": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "hp_max": { type: Sequelize.INTEGER, allowNull: false },
        "hp_actual": { type: Sequelize.INTEGER, allowNull: false },
        "ataque": { type: Sequelize.INTEGER, allowNull: false },
        "defensa": { type: Sequelize.INTEGER, allowNull: false },
        "ubicacion": { type: Sequelize.STRING(10), allowNull: false },
        "posicion": { type: Sequelize.INTEGER },
        "capturada_en": { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("now()") }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_1\" CHECK (nivel >= 1)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_2\" CHECK (experiencia >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_3\" CHECK (hp_max > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_4\" CHECK (hp_actual >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_5\" CHECK (ataque > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_6\" CHECK (defensa > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_7\" CHECK (ubicacion IN ('EQUIPO','DEPOSITO'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_8\" CHECK (posicion BETWEEN 1 AND 6)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_9\" CHECK (hp_actual <= hp_max)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"criaturas\" ADD CONSTRAINT \"criaturas_check_10\" CHECK ((ubicacion = 'EQUIPO' AND posicion IS NOT NULL) OR (ubicacion = 'DEPOSITO' AND posicion IS NULL))", { transaction })
    await qi.sequelize.query('ALTER TABLE criaturas ADD CONSTRAINT criaturas_posicion_unica UNIQUE (personaje_id, posicion) DEFERRABLE INITIALLY DEFERRED', { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("criaturas", { transaction })
}
