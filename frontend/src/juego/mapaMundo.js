export const DIMENSIONES_MUNDO = { ancho: 1200, alto: 820 }

export const NODOS_MUNDO = {
  ALDEA_LUMYR: { x: 620, y: 710 },
  SENDERO_SUSURROS: { x: 620, y: 520 },
  PRADERA_ASCUAS: { x: 340, y: 520 },
  RIO_MIRLYN: { x: 920, y: 520 },
  RIO_MIRLYN_PROFUNDO: { x: 920, y: 710 },
  ESPESURA_ARCANA: { x: 620, y: 310 },
  FORJALLAMA: { x: 920, y: 310 },
  CIELOS_FORJALLAMA: { x: 920, y: 120 },
  GRUTA_ECO_ETERNO: { x: 360, y: 310 },
  CORAZON_VELO: { x: 130, y: 310 },
}

export const CONEXIONES_MUNDO = [
  ['ALDEA_LUMYR', 'SENDERO_SUSURROS'],
  ['SENDERO_SUSURROS', 'PRADERA_ASCUAS'],
  ['SENDERO_SUSURROS', 'RIO_MIRLYN'],
  ['SENDERO_SUSURROS', 'ESPESURA_ARCANA'],
  ['RIO_MIRLYN', 'RIO_MIRLYN_PROFUNDO'],
  ['ESPESURA_ARCANA', 'GRUTA_ECO_ETERNO'],
  ['ESPESURA_ARCANA', 'FORJALLAMA'],
  ['FORJALLAMA', 'CIELOS_FORJALLAMA'],
  ['GRUTA_ECO_ETERNO', 'CORAZON_VELO'],
]

export function limitarZoom(valor) {
  return Math.round(Math.min(2.5, Math.max(0.6, valor)) * 100) / 100
}
