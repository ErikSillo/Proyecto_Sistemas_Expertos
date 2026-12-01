export const semillasRelacionadas = ["001-objetos.js", "002-especies.js"]

export async function up({ qi, Sequelize, transaction }) {
    await qi.createTable("objetos", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "codigo": { type: Sequelize.STRING(40), allowNull: false, unique: true },
        "nombre": { type: Sequelize.STRING(80), allowNull: false },
        "tipo": { type: Sequelize.STRING(20), allowNull: false },
        "valor": { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        "elemento": { type: Sequelize.STRING(20) },
        "precio": { type: Sequelize.INTEGER },
        "descripcion": { type: Sequelize.TEXT, allowNull: false, defaultValue: '' }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"objetos\" ADD CONSTRAINT \"objetos_check_1\" CHECK (tipo IN ('SELLO','CURACION','CLAVE'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"objetos\" ADD CONSTRAINT \"objetos_check_2\" CHECK (elemento IN ('ASCUA','RAIZ','CORRIENTE','VENDAVAL'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"objetos\" ADD CONSTRAINT \"objetos_check_3\" CHECK (precio IS NULL OR precio > 0)", { transaction })
    await qi.createTable("especies", {
        "id": { type: Sequelize.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
        "codigo": { type: Sequelize.STRING(40), allowNull: false, unique: true },
        "nombre": { type: Sequelize.STRING(60), allowNull: false },
        "elemento": { type: Sequelize.STRING(20), allowNull: false },
        "rareza": { type: Sequelize.STRING(20), allowNull: false },
        "nivel_base": { type: Sequelize.INTEGER, allowNull: false },
        "hp_base": { type: Sequelize.INTEGER, allowNull: false },
        "ataque_base": { type: Sequelize.INTEGER, allowNull: false },
        "defensa_base": { type: Sequelize.INTEGER, allowNull: false },
        "es_inicial": { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false }
    }, { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_1\" CHECK (elemento IN ('ASCUA','RAIZ','CORRIENTE','VENDAVAL','VELO'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_2\" CHECK (rareza IN ('COMUN','POCO_COMUN','RARO','MUY_RARO','LEGENDARIO'))", { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_3\" CHECK (nivel_base > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_4\" CHECK (hp_base > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_5\" CHECK (ataque_base > 0)", { transaction })
    await qi.sequelize.query("ALTER TABLE \"especies\" ADD CONSTRAINT \"especies_check_6\" CHECK (defensa_base > 0)", { transaction })
}

export async function down({ qi, transaction }) {
    await qi.dropTable("especies", { transaction })
    await qi.dropTable("objetos", { transaction })
}
