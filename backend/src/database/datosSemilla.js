// Datos del plan de Vaelthyra, version 2. No dependen de IDs predeterminados.
export const objetos = [
    {
        "codigo": "SELLO_RUNICO",
        "nombre": "Sello Rúnico",
        "tipo": "SELLO",
        "valor": 100,
        "elemento": null,
        "precio": 50,
        "descripcion": "Sello básico tallado con la técnica de los Ángeles Azules."
    },
    {
        "codigo": "SELLO_SUPERIOR",
        "nombre": "Sello Rúnico Superior",
        "tipo": "SELLO",
        "valor": 150,
        "elemento": null,
        "precio": 150,
        "descripcion": "Sello reforzado; mejora la probabilidad de vínculo."
    },
    {
        "codigo": "SELLO_ASCUA",
        "nombre": "Sello de Ascua",
        "tipo": "SELLO",
        "valor": 100,
        "elemento": "ASCUA",
        "precio": 80,
        "descripcion": "Eficaz con criaturas de Raíz; difícil con las de Corriente."
    },
    {
        "codigo": "SELLO_RAIZ",
        "nombre": "Sello de Raíz",
        "tipo": "SELLO",
        "valor": 100,
        "elemento": "RAIZ",
        "precio": 80,
        "descripcion": "Eficaz con criaturas de Vendaval; difícil con las de Ascua."
    },
    {
        "codigo": "SELLO_CORRIENTE",
        "nombre": "Sello de Corriente",
        "tipo": "SELLO",
        "valor": 100,
        "elemento": "CORRIENTE",
        "precio": 80,
        "descripcion": "Eficaz con criaturas de Ascua; difícil con las de Vendaval."
    },
    {
        "codigo": "SELLO_VENDAVAL",
        "nombre": "Sello de Vendaval",
        "tipo": "SELLO",
        "valor": 100,
        "elemento": "VENDAVAL",
        "precio": 80,
        "descripcion": "Eficaz con criaturas de Corriente; difícil con las de Raíz."
    },
    {
        "codigo": "ESENCIA_SANACION",
        "nombre": "Esencia de Sanación",
        "tipo": "CURACION",
        "valor": 25,
        "elemento": null,
        "precio": 40,
        "descripcion": "Restaura 25 HP a una criatura."
    },
    {
        "codigo": "AMULETO_CORRIENTE",
        "nombre": "Amuleto de Corriente",
        "tipo": "CLAVE",
        "valor": 0,
        "elemento": null,
        "precio": 400,
        "descripcion": "Permite descender al Río Mirlyn Profundo."
    }
]

export const especies = [
    {
        "codigo": "ASCUALAR",
        "nombre": "Ascualar",
        "elemento": "ASCUA",
        "rareza": "COMUN",
        "nivel_base": 2,
        "hp_base": 28,
        "ataque_base": 7,
        "defensa_base": 6,
        "es_inicial": true
    },
    {
        "codigo": "BRASARIN",
        "nombre": "Brasarín",
        "elemento": "ASCUA",
        "rareza": "COMUN",
        "nivel_base": 3,
        "hp_base": 32,
        "ataque_base": 8,
        "defensa_base": 6,
        "es_inicial": false
    },
    {
        "codigo": "PIROLING",
        "nombre": "Piroling",
        "elemento": "ASCUA",
        "rareza": "POCO_COMUN",
        "nivel_base": 4,
        "hp_base": 36,
        "ataque_base": 9,
        "defensa_base": 7,
        "es_inicial": false
    },
    {
        "codigo": "COLMIBRASA",
        "nombre": "Colmibrasa",
        "elemento": "ASCUA",
        "rareza": "POCO_COMUN",
        "nivel_base": 5,
        "hp_base": 40,
        "ataque_base": 10,
        "defensa_base": 8,
        "es_inicial": false
    },
    {
        "codigo": "VULKANIS",
        "nombre": "Vulkanis",
        "elemento": "ASCUA",
        "rareza": "RARO",
        "nivel_base": 8,
        "hp_base": 56,
        "ataque_base": 14,
        "defensa_base": 11,
        "es_inicial": false
    },
    {
        "codigo": "IGNAROK",
        "nombre": "Ignarok",
        "elemento": "ASCUA",
        "rareza": "MUY_RARO",
        "nivel_base": 10,
        "hp_base": 64,
        "ataque_base": 16,
        "defensa_base": 13,
        "es_inicial": false
    },
    {
        "codigo": "TERROZ",
        "nombre": "Terroz",
        "elemento": "RAIZ",
        "rareza": "COMUN",
        "nivel_base": 2,
        "hp_base": 30,
        "ataque_base": 6,
        "defensa_base": 8,
        "es_inicial": true
    },
    {
        "codigo": "MUSGRANO",
        "nombre": "Musgrano",
        "elemento": "RAIZ",
        "rareza": "COMUN",
        "nivel_base": 3,
        "hp_base": 34,
        "ataque_base": 7,
        "defensa_base": 9,
        "es_inicial": false
    },
    {
        "codigo": "PIEDRIX",
        "nombre": "Piedrix",
        "elemento": "RAIZ",
        "rareza": "POCO_COMUN",
        "nivel_base": 4,
        "hp_base": 38,
        "ataque_base": 8,
        "defensa_base": 10,
        "es_inicial": false
    },
    {
        "codigo": "RAIGRUM",
        "nombre": "Raigrum",
        "elemento": "RAIZ",
        "rareza": "POCO_COMUN",
        "nivel_base": 5,
        "hp_base": 42,
        "ataque_base": 9,
        "defensa_base": 11,
        "es_inicial": false
    },
    {
        "codigo": "GOLEMYR",
        "nombre": "Golemyr",
        "elemento": "RAIZ",
        "rareza": "RARO",
        "nivel_base": 8,
        "hp_base": 58,
        "ataque_base": 12,
        "defensa_base": 16,
        "es_inicial": false
    },
    {
        "codigo": "ANCESTRAIZ",
        "nombre": "Ancestraíz",
        "elemento": "RAIZ",
        "rareza": "MUY_RARO",
        "nivel_base": 10,
        "hp_base": 66,
        "ataque_base": 14,
        "defensa_base": 18,
        "es_inicial": false
    },
    {
        "codigo": "MAREJIL",
        "nombre": "Marejil",
        "elemento": "CORRIENTE",
        "rareza": "COMUN",
        "nivel_base": 2,
        "hp_base": 29,
        "ataque_base": 6,
        "defensa_base": 7,
        "es_inicial": true
    },
    {
        "codigo": "GOTARIS",
        "nombre": "Gotaris",
        "elemento": "CORRIENTE",
        "rareza": "COMUN",
        "nivel_base": 3,
        "hp_base": 33,
        "ataque_base": 7,
        "defensa_base": 7,
        "es_inicial": false
    },
    {
        "codigo": "ONDINA_MENOR",
        "nombre": "Ondina Menor",
        "elemento": "CORRIENTE",
        "rareza": "POCO_COMUN",
        "nivel_base": 4,
        "hp_base": 37,
        "ataque_base": 9,
        "defensa_base": 8,
        "es_inicial": false
    },
    {
        "codigo": "CORRIENTA",
        "nombre": "Corrienta",
        "elemento": "CORRIENTE",
        "rareza": "POCO_COMUN",
        "nivel_base": 5,
        "hp_base": 41,
        "ataque_base": 10,
        "defensa_base": 9,
        "es_inicial": false
    },
    {
        "codigo": "ABISMIR",
        "nombre": "Abismir",
        "elemento": "CORRIENTE",
        "rareza": "RARO",
        "nivel_base": 8,
        "hp_base": 55,
        "ataque_base": 13,
        "defensa_base": 12,
        "es_inicial": false
    },
    {
        "codigo": "THALASSOR",
        "nombre": "Thalassor",
        "elemento": "CORRIENTE",
        "rareza": "MUY_RARO",
        "nivel_base": 10,
        "hp_base": 63,
        "ataque_base": 15,
        "defensa_base": 14,
        "es_inicial": false
    },
    {
        "codigo": "BRISALIN",
        "nombre": "Brisalín",
        "elemento": "VENDAVAL",
        "rareza": "COMUN",
        "nivel_base": 2,
        "hp_base": 26,
        "ataque_base": 8,
        "defensa_base": 5,
        "es_inicial": true
    },
    {
        "codigo": "PLUMAVID",
        "nombre": "Plumavid",
        "elemento": "VENDAVAL",
        "rareza": "COMUN",
        "nivel_base": 3,
        "hp_base": 30,
        "ataque_base": 9,
        "defensa_base": 5,
        "es_inicial": false
    },
    {
        "codigo": "VENTISCA_MENOR",
        "nombre": "Ventisca Menor",
        "elemento": "VENDAVAL",
        "rareza": "POCO_COMUN",
        "nivel_base": 4,
        "hp_base": 34,
        "ataque_base": 10,
        "defensa_base": 6,
        "es_inicial": false
    },
    {
        "codigo": "ALAZAR",
        "nombre": "Alazar",
        "elemento": "VENDAVAL",
        "rareza": "POCO_COMUN",
        "nivel_base": 5,
        "hp_base": 38,
        "ataque_base": 11,
        "defensa_base": 7,
        "es_inicial": false
    },
    {
        "codigo": "TORBELLINTH",
        "nombre": "Torbellinth",
        "elemento": "VENDAVAL",
        "rareza": "RARO",
        "nivel_base": 8,
        "hp_base": 50,
        "ataque_base": 16,
        "defensa_base": 9,
        "es_inicial": false
    },
    {
        "codigo": "ZEPHYRION",
        "nombre": "Zephyrion",
        "elemento": "VENDAVAL",
        "rareza": "MUY_RARO",
        "nivel_base": 10,
        "hp_base": 58,
        "ataque_base": 18,
        "defensa_base": 10,
        "es_inicial": false
    },
    {
        "codigo": "IGNIS_RAIZ",
        "nombre": "Ignis-Raíz",
        "elemento": "ASCUA",
        "rareza": "LEGENDARIO",
        "nivel_base": 12,
        "hp_base": 80,
        "ataque_base": 18,
        "defensa_base": 16,
        "es_inicial": false
    },
    {
        "codigo": "VENTACORR",
        "nombre": "Ventacorr",
        "elemento": "CORRIENTE",
        "rareza": "LEGENDARIO",
        "nivel_base": 12,
        "hp_base": 76,
        "ataque_base": 20,
        "defensa_base": 14,
        "es_inicial": false
    },
    {
        "codigo": "VELARION",
        "nombre": "Velarion",
        "elemento": "VENDAVAL",
        "rareza": "LEGENDARIO",
        "nivel_base": 15,
        "hp_base": 95,
        "ataque_base": 22,
        "defensa_base": 20,
        "es_inicial": false
    },
    {
        "codigo": "NYXVAEL",
        "nombre": "Nyxvael",
        "elemento": "VELO",
        "rareza": "LEGENDARIO",
        "nivel_base": 18,
        "hp_base": 110,
        "ataque_base": 26,
        "defensa_base": 22,
        "es_inicial": false
    }
]

export const zonas = [
    {
        "codigo": "ALDEA_LUMYR",
        "nombre": "Aldea Lumyr",
        "tipo": "PUEBLO",
        "descripcion": "Hogar del Archivo fundado por los Ángeles Azules. Aquí comienza todo Custodio.",
        "explorable": false,
        "tiene_curacion": true,
        "tiene_tienda": true,
        "es_santuario": true,
        "prob_nada": 0,
        "prob_criatura": 0,
        "prob_objeto": 0,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "SENDERO_SUSURROS",
        "nombre": "Sendero de los Susurros",
        "tipo": "ZONA",
        "descripcion": "Un camino de hierba alta donde el viento repite nombres olvidados.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 30,
        "prob_criatura": 55,
        "prob_objeto": 15,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "PRADERA_ASCUAS",
        "nombre": "Pradera de Ascuas",
        "tipo": "ZONA",
        "descripcion": "Llanura soleada donde la hierba brilla como brasas.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 25,
        "prob_criatura": 60,
        "prob_objeto": 15,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "RIO_MIRLYN",
        "nombre": "Río Mirlyn",
        "tipo": "ZONA",
        "descripcion": "Aguas claras que esconden una corriente más profunda.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 30,
        "prob_criatura": 55,
        "prob_objeto": 15,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "RIO_MIRLYN_PROFUNDO",
        "nombre": "Río Mirlyn Profundo",
        "tipo": "ZONA",
        "descripcion": "Bajo la superficie, la corriente guarda criaturas antiguas.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 25,
        "prob_criatura": 65,
        "prob_objeto": 10,
        "requisito_tipo": "OBJETO",
        "requisito_valor": null,
        "requisito_objeto_codigo": "AMULETO_CORRIENTE"
    },
    {
        "codigo": "ESPESURA_ARCANA",
        "nombre": "Espesura Arcana",
        "tipo": "ZONA",
        "descripcion": "Bosque denso con un Santuario Rúnico entre las raíces.",
        "explorable": true,
        "tiene_curacion": true,
        "tiene_tienda": false,
        "es_santuario": true,
        "prob_nada": 25,
        "prob_criatura": 60,
        "prob_objeto": 15,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "GRUTA_ECO_ETERNO",
        "nombre": "Gruta del Eco Eterno",
        "tipo": "ZONA",
        "descripcion": "Cueva sellada por la Orden; cada paso vuelve como un canto.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 20,
        "prob_criatura": 70,
        "prob_objeto": 10,
        "requisito_tipo": "ESPECIES_CAPTURADAS",
        "requisito_valor": 3,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "FORJALLAMA",
        "nombre": "Forjallama",
        "tipo": "PUEBLO",
        "descripcion": "Pueblo de herreros al pie de los volcanes del norte.",
        "explorable": false,
        "tiene_curacion": true,
        "tiene_tienda": true,
        "es_santuario": true,
        "prob_nada": 0,
        "prob_criatura": 0,
        "prob_objeto": 0,
        "requisito_tipo": "NIVEL",
        "requisito_valor": 4,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "CIELOS_FORJALLAMA",
        "nombre": "Cielos de Forjallama",
        "tipo": "ZONA",
        "descripcion": "Corrientes de aire caliente sobre las forjas.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 25,
        "prob_criatura": 65,
        "prob_objeto": 10,
        "requisito_tipo": "NINGUNO",
        "requisito_valor": null,
        "requisito_objeto_codigo": null
    },
    {
        "codigo": "CORAZON_VELO",
        "nombre": "Corazón del Velo",
        "tipo": "ZONA",
        "descripcion": "Donde el azul del Velo aún late.",
        "explorable": true,
        "tiene_curacion": false,
        "tiene_tienda": false,
        "es_santuario": false,
        "prob_nada": 0,
        "prob_criatura": 100,
        "prob_objeto": 0,
        "requisito_tipo": "LEGENDARIOS",
        "requisito_valor": 3,
        "requisito_objeto_codigo": null
    }
]

export const conexiones = [
    [
        "ALDEA_LUMYR",
        "SENDERO_SUSURROS"
    ],
    [
        "SENDERO_SUSURROS",
        "PRADERA_ASCUAS"
    ],
    [
        "SENDERO_SUSURROS",
        "RIO_MIRLYN"
    ],
    [
        "SENDERO_SUSURROS",
        "ESPESURA_ARCANA"
    ],
    [
        "RIO_MIRLYN",
        "RIO_MIRLYN_PROFUNDO"
    ],
    [
        "ESPESURA_ARCANA",
        "GRUTA_ECO_ETERNO"
    ],
    [
        "ESPESURA_ARCANA",
        "FORJALLAMA"
    ],
    [
        "FORJALLAMA",
        "CIELOS_FORJALLAMA"
    ],
    [
        "GRUTA_ECO_ETERNO",
        "CORAZON_VELO"
    ]
]

export const apariciones = [
    {
        "zona": "SENDERO_SUSURROS",
        "codigo": "BRISALIN",
        "peso": 55
    },
    {
        "zona": "SENDERO_SUSURROS",
        "codigo": "PIEDRIX",
        "peso": 45
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "ASCUALAR",
        "peso": 22
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "BRASARIN",
        "peso": 18
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "TERROZ",
        "peso": 35
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "PIROLING",
        "peso": 20
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "COLMIBRASA",
        "peso": 5
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "MAREJIL",
        "peso": 40
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "GOTARIS",
        "peso": 35
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "ONDINA_MENOR",
        "peso": 20
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "CORRIENTA",
        "peso": 5
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "CORRIENTA",
        "peso": 50
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "ABISMIR",
        "peso": 35
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "THALASSOR",
        "peso": 10
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "VENTACORR",
        "peso": 5
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "MUSGRANO",
        "peso": 25
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "PLUMAVID",
        "peso": 25
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "VENTISCA_MENOR",
        "peso": 20
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "RAIGRUM",
        "peso": 20
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "COLMIBRASA",
        "peso": 10
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "ALAZAR",
        "peso": 35
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "GOLEMYR",
        "peso": 30
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "IGNAROK",
        "peso": 15
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "ANCESTRAIZ",
        "peso": 15
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "VELARION",
        "peso": 5
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "VULKANIS",
        "peso": 40
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "TORBELLINTH",
        "peso": 40
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "ZEPHYRION",
        "peso": 15
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "IGNIS_RAIZ",
        "peso": 5
    },
    {
        "zona": "CORAZON_VELO",
        "codigo": "NYXVAEL",
        "peso": 100
    }
]

export const zonaObjetos = [
    {
        "zona": "SENDERO_SUSURROS",
        "codigo": "SELLO_RUNICO",
        "peso": 60
    },
    {
        "zona": "SENDERO_SUSURROS",
        "codigo": "ESENCIA_SANACION",
        "peso": 40
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "SELLO_RUNICO",
        "peso": 40
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "ESENCIA_SANACION",
        "peso": 50
    },
    {
        "zona": "PRADERA_ASCUAS",
        "codigo": "SELLO_ASCUA",
        "peso": 10
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "SELLO_RUNICO",
        "peso": 40
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "ESENCIA_SANACION",
        "peso": 40
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "SELLO_CORRIENTE",
        "peso": 15
    },
    {
        "zona": "RIO_MIRLYN",
        "codigo": "AMULETO_CORRIENTE",
        "peso": 5
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "SELLO_SUPERIOR",
        "peso": 40
    },
    {
        "zona": "RIO_MIRLYN_PROFUNDO",
        "codigo": "ESENCIA_SANACION",
        "peso": 60
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "SELLO_RUNICO",
        "peso": 40
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "ESENCIA_SANACION",
        "peso": 40
    },
    {
        "zona": "ESPESURA_ARCANA",
        "codigo": "SELLO_VENDAVAL",
        "peso": 20
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "SELLO_SUPERIOR",
        "peso": 50
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "ESENCIA_SANACION",
        "peso": 30
    },
    {
        "zona": "GRUTA_ECO_ETERNO",
        "codigo": "SELLO_RAIZ",
        "peso": 20
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "SELLO_SUPERIOR",
        "peso": 40
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "ESENCIA_SANACION",
        "peso": 40
    },
    {
        "zona": "CIELOS_FORJALLAMA",
        "codigo": "SELLO_ASCUA",
        "peso": 20
    }
]

export const fragmentos = [
    {
        "orden": 1,
        "codigo": "ORDEN_AZUL",
        "condicion_tipo": "INICIO",
        "condicion_valor": null,
        "titulo": "La Orden de los Ángeles Azules",
        "texto": "Antes de la Disonancia, el Velo Primordial era custodiado por la Orden de los Ángeles Azules. Su azul no era un uniforme: es el brillo que aparece cuando las cuatro fuerzas están en equilibrio. Ellos fundaron el Archivo de Lumyr y tallaron la runa que hoy llevas."
    },
    {
        "orden": 2,
        "codigo": "RUNA_RESPONDE",
        "condicion_tipo": "PRIMERA_CAPTURA",
        "condicion_valor": null,
        "titulo": "La runa responde",
        "texto": "Al vincularte por primera vez, tu runa brilló en azul. Los registros del Archivo dicen que solo los Ángeles Azules lograban vincularse sin dominar a una criatura."
    },
    {
        "orden": 3,
        "codigo": "REFUGIOS_ORDEN",
        "condicion_tipo": "ZONA",
        "condicion_valor": "ESPESURA_ARCANA",
        "titulo": "Los refugios de la Orden",
        "texto": "Los Santuarios Rúnicos fueron levantados por los Ángeles Azules como refugios para sus Custodios. Todavía recuerdan a quien los toca."
    },
    {
        "orden": 4,
        "codigo": "PLUMA_QUEMADA",
        "condicion_tipo": "ZONA",
        "condicion_valor": "FORJALLAMA",
        "titulo": "La pluma quemada",
        "texto": "En Forjallama se conserva una pluma azul ennegrecida por el fuego. Los herreros dicen que cayó del cielo la noche de la Disonancia."
    },
    {
        "orden": 5,
        "codigo": "ECO_ALAS",
        "condicion_tipo": "ZONA",
        "condicion_valor": "GRUTA_ECO_ETERNO",
        "titulo": "El eco de las alas",
        "texto": "En lo profundo de la Gruta se escucha un canto antiguo: las voces de los Ángeles Azules que sellaron la cueva tras la Disonancia."
    },
    {
        "orden": 6,
        "codigo": "ULTIMO_ANGEL",
        "condicion_tipo": "LEGENDARIOS",
        "condicion_valor": "3",
        "titulo": "El último Ángel",
        "texto": "Los tres Guardianes guardan el mismo recuerdo: un Ángel Azul que intentó contener las cuatro fuerzas dentro de sí para protegerlas. El Velo no resistió. Su nombre era Nyxvael."
    },
    {
        "orden": 7,
        "codigo": "VELO_RESTAURADO",
        "condicion_tipo": "ESPECIE",
        "condicion_valor": "NYXVAEL",
        "titulo": "El Velo restaurado",
        "texto": "Nyxvael no quiso destruir el Velo, quiso salvarlo. Al vincularte con él, las cuatro fuerzas vuelven a brillar en azul. La Orden tiene de nuevo un Ángel Azul: tú."
    }
]
