export const LORE_ZONAS = {
  ALDEA_LUMYR: {
    nombre: 'Aldea Lumyr',
    subtitulo: 'REFUGIO DE LOS ÁNGELES AZULES',
    elemento: 'VELO',
    frases: [
      'Hogar del Archivo fundado por los Ángeles Azules. Sus runas protegen el primer vínculo de cada Custodio.',
      'Entre el Santuario Rúnico, el Mercado de Bram y el Gremio de la Orden comienzan todas las expediciones.',
    ],
    consejo: 'Sana gratis a tu equipo en el Santuario, acepta encargos en el Gremio y equipa Sellos Rúnicos antes de partir.',
  },
  SENDERO_SUSURROS: {
    nombre: 'Sendero de los Susurros',
    subtitulo: 'RUTA DE HIERBA ALTA',
    elemento: 'VENDAVAL',
    frases: [
      'Un camino de hierba alta donde el viento repite nombres olvidados de antiguos guardianes.',
      'Sus cuatro bifurcaciones conectan la aldea con las tierras elementales de Vaelthyra.',
    ],
    consejo: 'Explora las matas de hierba alta para practicar combates y capturar tus primeras criaturas de apoyo.',
  },
  PRADERA_ASCUAS: {
    nombre: 'Pradera de Ascuas',
    subtitulo: 'LLANURA DE BRASAS',
    elemento: 'ASCUA',
    frases: [
      'Llanura soleada donde la hierba brilla como brasas vivas al caer la tarde.',
      'Las criaturas de Ascua prosperan aquí bajo el calor seco que desciende del norte.',
    ],
    consejo: 'Las criaturas de Corriente tienen ventaja (1.5×) frente a los guardianes de Ascua de esta pradera.',
  },
  RIO_MIRLYN: {
    nombre: 'Río Mirlyn',
    subtitulo: 'RIBERA CRISTALINA',
    elemento: 'CORRIENTE',
    frases: [
      'Aguas claras que esconden una corriente más profunda y antigua bajo su cauce.',
      'Sus orillas atraen criaturas de Corriente capaces de sentir cada cambio en la lluvia.',
    ],
    consejo: 'Quienes portan el Amuleto de Corriente pueden descender desde aquí hacia las profundidades del río.',
  },
  RIO_MIRLYN_PROFUNDO: {
    nombre: 'Río Mirlyn Profundo',
    subtitulo: 'ABISMO DE CORRIENTE',
    elemento: 'CORRIENTE',
    frases: [
      'Bajo la superficie, la corriente guarda criaturas antiguas que solo responden al Amuleto de Corriente.',
      'Los cantos del agua resuenan en penumbra azulada alrededor de los pilares sumergidos.',
    ],
    consejo: 'Un equipo con afinidad de Vendaval resulta especialmente efectivo frente a las especies de las profundidades.',
  },
  ESPESURA_ARCANA: {
    nombre: 'Espesura Arcana',
    subtitulo: 'BOSQUE DEL SANTUARIO ANTIGUO',
    elemento: 'RAIZ',
    frases: [
      'Bosque denso donde un Santuario Rúnico late entre raíces milenarias cubiertas de musgo.',
      'Quienes respetan el equilibrio de Raíz encuentran refugio y curación bajo su copa.',
    ],
    consejo: 'Aprovecha el Santuario oculto entre los árboles para sanar sin regresar hasta Aldea Lumyr.',
  },
  GRUTA_ECO_ETERNO: {
    nombre: 'Gruta del Eco Eterno',
    subtitulo: 'CAVERNAS SELLADAS DE LA ORDEN',
    elemento: 'VELO',
    frases: [
      'Cueva sellada por la Orden; cada paso vuelve como un canto que despierta ecos del pasado.',
      'Solo los Custodios con un vínculo firme entre especies logran adentrarse en sus cámaras.',
    ],
    consejo: 'Prepara Sellos Rúnicos Superiores: aquí habitan especies raras y muy raras difíciles de vincular.',
  },
  FORJALLAMA: {
    nombre: 'Forjallama',
    subtitulo: 'CIUDADELA DE HERREROS',
    elemento: 'ASCUA',
    frases: [
      'Pueblo de herreros al pie de los volcanes del norte, donde el acero se templa con energía elemental.',
      'Sus yunques y santuarios sostienen a los viajeros antes de ascender hacia los cielos volcánicos.',
    ],
    consejo: 'Fija aquí tu punto de reaparición y reabastécete antes de explorar los Cielos de Forjallama.',
  },
  CIELOS_FORJALLAMA: {
    nombre: 'Cielos de Forjallama',
    subtitulo: 'CORRIENTES ASCENDENTES',
    elemento: 'VENDAVAL',
    frases: [
      'Corrientes de aire caliente se elevan sobre las forjas llevando chispas hasta las nubes.',
      'En estas alturas planean criaturas veloces que dominan tanto el viento como el fuego.',
    ],
    consejo: 'Alterna relevos entre tus criaturas para responder tanto a especies de Vendaval como de Ascua.',
  },
  CORAZON_VELO: {
    nombre: 'Corazón del Velo',
    subtitulo: 'NÚCLEO DE VAELTHYRA',
    elemento: 'VELO',
    frases: [
      'Donde los cinco elementos convergen y la energía del Velo late al descubierto.',
      'Solo los Custodios más experimentados pisan este umbral sagrado de la Orden.',
    ],
    consejo: 'Reserva tus técnicas elementales especiales y Esencias de Sanación para los guardianes legendarios.',
  },
}

export function obtenerLoreZona(codigo, nombreFallback = 'Vaelthyra', indice = 0) {
  const entrada = LORE_ZONAS[codigo]
  if (!entrada) {
    return {
      nombre: nombreFallback,
      subtitulo: 'TIERRAS DE VAELTHYRA',
      elemento: 'VELO',
      texto: `Adentrándote en ${nombreFallback}. Mantén atento tu vínculo elemental.`,
    }
  }
  const frases = entrada.frases
  const texto = frases[Math.abs(indice) % frases.length]
  return {
    nombre: entrada.nombre,
    subtitulo: entrada.subtitulo,
    elemento: entrada.elemento,
    texto,
  }
}

export function obtenerTarjetasLoreZona(codigo, nombreFallback = 'Vaelthyra', descripcionFallback = '') {
  const entrada = LORE_ZONAS[codigo]
  if (!entrada) {
    const base = descripcionFallback || `Territorio inexplorado de ${nombreFallback}.`
    return {
      nombre: nombreFallback,
      subtitulo: 'TIERRAS DE VAELTHYRA',
      elemento: 'VELO',
      tarjetas: [
        { etiqueta: 'CRÓNICA DE LA ZONA', titulo: 'Historia del lugar', texto: base },
        { etiqueta: 'ECOS DEL VELO', titulo: 'Lo que cuentan los Custodios', texto: 'Cada paso revela nuevos vínculos elementales.' },
        { etiqueta: 'ARCHIVO DE LUMYR', titulo: 'Nota de expedición', texto: 'Mantén tu equipo sano y lleva Sellos Rúnicos.' },
      ],
    }
  }
  return {
    nombre: entrada.nombre,
    subtitulo: entrada.subtitulo,
    elemento: entrada.elemento,
    tarjetas: [
      { etiqueta: 'CRÓNICA DE LA ZONA', titulo: 'Historia del lugar', texto: entrada.frases[0] },
      { etiqueta: 'ECOS DEL VELO', titulo: 'Lo que cuentan los Custodios', texto: entrada.frases[1] },
      { etiqueta: 'ARCHIVO DE LUMYR', titulo: 'Nota de expedición', texto: entrada.consejo },
    ],
  }
}
