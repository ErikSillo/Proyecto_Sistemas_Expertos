import { OBSTACULOS_ALDEA, pasoLibre } from './movimiento.js'

export const SALIDAS_SENDERO = [
  { id: 'norte', destino: 'ESPESURA_ARCANA', x: 480, y: 60, radio: 75 },
  { id: 'oeste', destino: 'PRADERA_ASCUAS', x: 70, y: 320, radio: 75 },
  { id: 'este', destino: 'RIO_MIRLYN', x: 890, y: 320, radio: 75 },
  { id: 'sur', destino: 'ALDEA_LUMYR', x: 442, y: 580, radio: 75 },
]

const salida = (id, destino, x, y) => ({ id, destino, x, y, radio: 75 })
const huellas = (...figuras) => figuras.map(([x, y, radioX, radioY]) => ({ x, y, radioX, radioY }))

export const MAPAS_GRAFICOS = {
  ALDEA_LUMYR: {
    imagen: 'aldea-lumyr.png',
    obstaculos: [
      ...OBSTACULOS_ALDEA,
      ...huellas(
        [42, 270, 28, 31], [116, 310, 23, 26], [138, 490, 26, 25],
        [95, 555, 44, 36], [670, 535, 34, 36], [774, 557, 37, 30],
        [895, 490, 48, 38], [730, 100, 27, 24], [886, 89, 44, 45],
        // Copas y ramas que sobresalen de los troncos.
        [63, 38, 62, 48], [145, 38, 67, 43], [33, 107, 37, 53],
        [326, 31, 90, 37], [676, 30, 92, 35], [853, 41, 95, 48],
        [29, 350, 32, 69], [42, 497, 44, 77], [160, 615, 124, 41],
        [843, 610, 112, 46], [928, 405, 41, 62], [948, 216, 31, 60],
      ),
    ],
    puntos: [
      { id: 'santuario', nombre: 'Santuario Rúnico', x: 160, y: 255, radio: 105 },
      { id: 'mercado', nombre: 'Mercado de Runas', x: 800, y: 300, radio: 105 },
      { id: 'gremio', nombre: 'Gremio de la Orden', x: 480, y: 585, radio: 85 },
      salida('norte', 'SENDERO_SUSURROS', 510, 75),
    ],
  },
  SENDERO_SUSURROS: {
    imagen: 'sendero-cuatro-caminos.png',
    obstaculos: huellas(
      [146, 130, 52, 41], [245, 121, 39, 27], [247, 217, 25, 20],
      [323, 188, 17, 12], [88, 410, 35, 27], [151, 562, 64, 57],
      [259, 588, 33, 25], [825, 155, 60, 54], [660, 179, 35, 26],
      [901, 268, 33, 20], [699, 467, 37, 29], [870, 536, 69, 57],
      [112, 54, 109, 63], [236, 43, 82, 52], [348, 34, 61, 38],
      [645, 34, 80, 45], [791, 55, 104, 63], [908, 84, 58, 83],
      [46, 211, 61, 93], [47, 439, 59, 67], [146, 515, 76, 57],
      [219, 619, 112, 52], [617, 609, 79, 47], [855, 599, 98, 55],
      [915, 415, 54, 61],
    ),
    puntos: SALIDAS_SENDERO,
    matas: [
      [218, 239, 78, false], [343, 193, 89, true], [627, 199, 80, false],
      [701, 242, 98, true], [282, 416, 88, true], [350, 462, 97, false],
      [589, 430, 96, true], [725, 403, 85, false], [586, 498, 84, false],
      [390, 528, 81, true],
    ],
  },
  PRADERA_ASCUAS: {
    imagen: 'pradera-ascuas.png',
    obstaculos: huellas(
      [122, 144, 52, 39], [188, 116, 29, 24], [332, 138, 17, 13],
      [150, 245, 15, 11], [596, 224, 22, 14], [760, 123, 44, 27],
      [831, 188, 26, 16], [851, 135, 44, 35], [101, 396, 40, 34],
      [63, 361, 27, 38], [161, 355, 20, 14], [261, 407, 15, 11],
      [556, 482, 23, 17], [671, 526, 51, 26], [881, 556, 53, 49],
      [94, 51, 105, 53], [260, 38, 96, 35], [44, 263, 43, 58],
      [52, 480, 58, 60], [151, 565, 83, 54], [256, 611, 59, 43],
      [691, 30, 94, 38], [866, 50, 96, 57],
      [919, 365, 45, 54], [843, 443, 73, 55], [735, 595, 80, 39],
    ),
    puntos: [salida('este', 'SENDERO_SUSURROS', 890, 278)],
    matas: [[280, 240, 83, true], [518, 220, 78, false], [390, 430, 87, false], [660, 450, 83, true]],
    tinte: 0xf6c17a,
  },
  RIO_MIRLYN: {
    imagen: 'rio-mirlyn.png',
    puntos: [
      salida('oeste', 'SENDERO_SUSURROS', 70, 300),
      salida('sur', 'RIO_MIRLYN_PROFUNDO', 438, 580),
    ],
    matas: [[290, 240, 83, true], [470, 210, 85, false], [330, 420, 88, false], [590, 350, 88, true]],
    obstaculos: [
      ...huellas(
        [128, 155, 45, 44], [190, 137, 36, 29], [224, 175, 22, 14],
        [380, 111, 46, 34], [606, 117, 38, 24], [752, 175, 57, 34],
        [332, 297, 17, 13], [119, 482, 43, 46], [196, 441, 40, 28],
        [324, 501, 22, 14],
        [79, 53, 84, 64], [218, 34, 98, 49], [353, 27, 68, 37],
        [605, 45, 102, 63], [764, 61, 105, 72], [31, 203, 36, 61],
        [34, 397, 43, 55], [90, 510, 75, 60], [239, 596, 92, 57],
      ),
      { x: 877, y: 0, ancho: 83, alto: 264 },
      { x: 796, y: 264, ancho: 164, alto: 65 },
      { x: 686, y: 329, ancho: 274, alto: 113 },
      { x: 570, y: 442, ancho: 390, alto: 62 },
      { x: 490, y: 504, ancho: 470, alto: 136 },
    ],
  },
  ESPESURA_ARCANA: {
    imagen: 'espesura-arcana.png',
    obstaculos: huellas(
      [371, 205, 70, 42], [339, 139, 106, 48], [463, 163, 29, 21],
      [115, 157, 43, 41], [95, 242, 42, 31], [139, 275, 25, 18],
      [520, 165, 22, 14], [682, 199, 22, 12], [720, 88, 34, 28],
      [854, 174, 56, 46], [815, 244, 43, 28], [88, 486, 44, 39],
      [222, 547, 42, 28], [292, 613, 33, 18], [632, 434, 22, 13],
      [805, 528, 44, 28], [890, 555, 47, 47],
      [78, 57, 80, 56], [226, 36, 98, 49], [443, 47, 111, 52],
      [710, 28, 83, 44], [864, 69, 95, 65], [938, 213, 38, 53],
      [42, 375, 47, 47], [54, 541, 61, 65], [180, 612, 96, 39],
      [770, 594, 94, 47], [928, 447, 46, 70],
    ),
    puntos: [
      salida('sur', 'SENDERO_SUSURROS', 468, 580),
      salida('oeste', 'GRUTA_ECO_ETERNO', 70, 307),
      salida('este', 'FORJALLAMA', 890, 306),
      { id: 'santuario', nombre: 'Santuario Rúnico', x: 380, y: 257, radio: 73 },
    ],
    matas: [[290, 235, 80, true], [665, 230, 91, false], [293, 440, 90, false], [663, 432, 87, true]],
    tinte: 0xbecfa8,
  },
  GRUTA_ECO_ETERNO: {
    imagen: 'gruta-eco-eterno.png',
    puntos: [
      salida('oeste', 'ESPESURA_ARCANA', 55, 305),
      salida('este', 'CORAZON_VELO', 905, 309),
    ],
    matas: [[224, 218, 54, false], [543, 186, 55, true], [358, 502, 60, true], [789, 394, 60, false]],
    tinte: 0xa394db,
    obstaculos: huellas(
      [82, 95, 125, 135], [205, 57, 85, 143], [299, 104, 73, 93],
      [437, 62, 73, 86], [582, 42, 115, 52], [754, 57, 102, 71],
      [890, 84, 107, 103], [933, 193, 37, 64],
      [586, 143, 45, 34], [678, 322, 58, 42], [288, 474, 45, 35],
      [53, 448, 68, 113], [114, 544, 79, 96], [232, 614, 119, 52],
      [468, 637, 119, 61], [735, 488, 51, 81], [818, 504, 74, 123],
      [900, 457, 59, 119], [830, 616, 145, 48],
    ),
  },
  RIO_MIRLYN_PROFUNDO: {
    imagen: 'rio-mirlyn-profundo.png',
    puntos: [salida('norte', 'RIO_MIRLYN', 478, 58)],
    matas: [[234, 221, 73, true], [609, 165, 56, false], [180, 425, 65, false], [713, 489, 70, true]],
    tinte: 0x7fd5b9,
    obstaculos: huellas(
      [89, 56, 108, 117], [172, 70, 99, 116], [273, 81, 122, 85],
      [107, 168, 121, 50], [339, 38, 90, 52],
      [620, 70, 88, 73], [738, 81, 93, 117], [893, 83, 119, 148],
      [737, 155, 58, 39], [903, 235, 93, 82], [841, 321, 52, 44],
      [897, 403, 96, 91], [864, 500, 115, 58], [729, 588, 144, 86],
      [58, 283, 88, 53], [35, 398, 76, 92], [125, 462, 62, 36],
      [94, 568, 128, 101], [221, 610, 143, 44], [384, 628, 73, 33],
    ),
  },
  FORJALLAMA: {
    imagen: 'forjallama.png',
    puntos: [
      salida('oeste', 'ESPESURA_ARCANA', 63, 348),
      salida('norte', 'CIELOS_FORJALLAMA', 491, 60),
      { id: 'santuario', nombre: 'Santuario Rúnico', x: 225, y: 312, radio: 80 },
      { id: 'mercado', nombre: 'Mercado de Runas', x: 676, y: 316, radio: 80 },
    ],
    obstaculos: huellas(
      [175, 117, 123, 151], [313, 170, 114, 88], [69, 167, 76, 135],
      [385, 44, 65, 145], [591, 54, 60, 138], [710, 77, 105, 91],
      [732, 188, 136, 81], [902, 147, 85, 164], [905, 410, 71, 141],
      [823, 496, 86, 89], [720, 598, 125, 73], [546, 638, 119, 48],
      [294, 614, 137, 80], [172, 552, 98, 100], [55, 485, 87, 109],
    ),
  },
  CIELOS_FORJALLAMA: {
    imagen: 'cielos-forjallama.png',
    puntos: [salida('sur', 'FORJALLAMA', 451, 584)],
    matas: [[170, 337, 67, true], [333, 430, 60, false], [683, 396, 65, true], [655, 152, 55, false]],
    tinte: 0xf3be74,
    obstaculos: huellas(
      [90, 75, 135, 91], [222, 34, 99, 63], [349, 23, 75, 38],
      [549, 23, 148, 46], [822, 43, 137, 88], [934, 125, 56, 101],
      [215, 185, 30, 23], [698, 257, 44, 27], [240, 432, 37, 31],
      [24, 309, 47, 145], [70, 456, 77, 127], [156, 564, 111, 96],
      [286, 620, 126, 48], [927, 362, 51, 156], [835, 473, 100, 84],
      [738, 554, 105, 81], [599, 617, 96, 59],
    ),
  },
  CORAZON_VELO: {
    imagen: 'corazon-velo.png',
    puntos: [salida('oeste', 'GRUTA_ECO_ETERNO', 60, 326)],
    matas: [[174, 245, 60, true], [720, 242, 64, false], [325, 516, 64, true], [723, 453, 66, false]],
    tinte: 0x8fc9f5,
    obstaculos: huellas(
      [56, 72, 97, 148], [174, 87, 75, 105], [247, 36, 77, 75],
      [358, 41, 96, 51], [535, 124, 174, 94], [725, 51, 85, 78],
      [828, 74, 76, 117], [929, 143, 44, 150], [916, 374, 57, 131],
      [815, 545, 118, 96], [700, 583, 105, 63], [469, 627, 153, 52],
      [301, 588, 100, 48], [120, 542, 96, 89], [59, 452, 61, 100],
    ),
  },
}

const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export function buscarPunto(personaje, puntos, hierba) {
  function masCercano(candidatos, radio) {
    let mejor = null
    let menorDistancia = Infinity
    for (const punto of candidatos) {
      const separacion = distancia(personaje, punto)
      if (separacion < (radio ?? punto.radio) && separacion < menorDistancia) {
        mejor = punto
        menorDistancia = separacion
      }
    }
    return mejor
  }
  const punto = masCercano(puntos)
  if (punto) return punto
  const mata = masCercano(hierba, 46)
  return mata ? { id: 'explorar', mata: mata.id } : null
}

export function puntoDeEntrada(mapa, zonaOrigen, obstaculos = mapa.obstaculos ?? []) {
  const predeterminado = mapa.inicio ?? [420, 360]
  if (!zonaOrigen) return predeterminado
  const entrada = mapa.puntos?.find((punto) => punto.destino === zonaOrigen)
  if (!entrada) return predeterminado

  const [cx, cy] = predeterminado
  const dx = cx - entrada.x
  const dy = cy - entrada.y
  const dist = Math.hypot(dx, dy) || 1
  const ux = dx / dist
  const uy = dy / dist

  for (const d of [72, 88, 56, 104, 42, 0]) {
    const candidato = { x: Math.round(entrada.x + ux * d), y: Math.round(entrada.y + uy * d) }
    if (pasoLibre(entrada, candidato, obstaculos)) {
      return [candidato.x, candidato.y]
    }
  }
  return [entrada.x, entrada.y]
}

