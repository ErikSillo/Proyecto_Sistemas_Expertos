export const semillasRelacionadas = ["003-zonas.js", "004-conexiones.js", "005-apariciones.js", "006-zona-objetos.js"]

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("zonas", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "codigo": { type: Sequelize.STRING(40), allowNull: false, unique: true },
        "nombre": { type: Sequelize.STRING(80), allowNull: false },
        "tipo": { type: Sequelize.STRING(20), allowNull: false },
        "descripcion": { type: Sequelize.TEXT, allowNull: false, defaultValue: '' },
        "explorable": { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        "tiene_curacion": { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        "tiene_tienda": { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        "es_santuario": { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        "prob_nada": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "prob_criatura": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "prob_objeto": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "requisito_tipo": { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'NINGUNO' },
        "requisito_valor": { type: Sequelize.INTEGER },
        "requisito_objeto_id": { type: Sequelize.INTEGER, references: { model: "objetos", key: "id" } }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_1\" CHECK (tipo IN ('PUEBLO','ZONA'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_2\" CHECK (prob_nada >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_3\" CHECK (prob_criatura >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_4\" CHECK (prob_objeto >= 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_5\" CHECK (requisito_tipo IN ('NINGUNO','NIVEL','ESPECIES_CAPTURADAS','OBJETO','LEGENDARIOS'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"zonas\" ADD CONSTRAINT \"zonas_check_6\" CHECK (NOT explorable OR prob_nada + prob_criatura + prob_objeto = 100)", { transaction })
    await qi.createTable("conexiones_zonas", {
        "origen_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "zonas", key: "id" } },
        "destino_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "zonas", key: "id" } }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"conexiones_zonas\" ADD CONSTRAINT \"conexiones_zonas_check_1\" CHECK (origen_id <> destino_id)", { transaction })
    await qi.createTable("apariciones", {
        "zona_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "zonas", key: "id" } },
        "especie_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "especies", key: "id" } },
        "peso": { type: Sequelize.INTEGER, allowNull: false }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"apariciones\" ADD CONSTRAINT \"apariciones_check_1\" CHECK (peso > 0)", { transaction })
    await qi.createTable("zona_objetos", {
        "zona_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "zonas", key: "id" } },
        "objeto_id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, references: { model: "objetos", key: "id" } },
        "peso": { type: Sequelize.INTEGER, allowNull: false }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"zona_objetos\" ADD CONSTRAINT \"zona_objetos_check_1\" CHECK (peso > 0)", { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("zona_objetos", { transaction })
    await qi.dropTable("apariciones", { transaction })
    await qi.dropTable("conexiones_zonas", { transaction })
    await qi.dropTable("zonas", { transaction })
}
