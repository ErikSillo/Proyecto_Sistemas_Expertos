export const CLAVE_SONIDO = 'vaelthyra.sonido'
export const RUTA_CANCION_HIERBA = '/audio/hierba-se-movia.mp3'

let contextoAudio = null
let gananciaHierba = null
let intervaloHierba = null
let nodosHierba = []
let audioHierba = null
let hierbaActiva = false

function obtenerStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function obtenerContextoAudio() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!contextoAudio) {
    contextoAudio = new Ctx()
  }
  if (contextoAudio.state === 'suspended') {
    contextoAudio.resume().catch(() => {})
  }
  return contextoAudio
}

/**
 * Indica si los efectos de sonido están habilitados (activos por defecto).
 */
export function sonidoActivo() {
  const storage = obtenerStorage()
  if (!storage) return true
  try {
    return storage.getItem(CLAVE_SONIDO) !== 'off'
  } catch {
    return true
  }
}

function tocarTono(
  ctx,
  { tipo = 'sine', inicio = 0, duracion = 0.1, freqInicio = 440, freqFin = freqInicio, volumen = 0.08 },
  destino = ctx.destination
) {
  const ahora = ctx.currentTime + inicio
  const osc = ctx.createOscillator()
  const ganancia = ctx.createGain()

  osc.type = tipo
  osc.frequency.setValueAtTime(Math.max(20, freqInicio), ahora)
  if (freqFin !== freqInicio) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFin), ahora + duracion)
  }

  ganancia.gain.setValueAtTime(0.0001, ahora)
  ganancia.gain.linearRampToValueAtTime(volumen, ahora + Math.min(0.015, duracion * 0.25))
  ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion)

  osc.connect(ganancia)
  ganancia.connect(destino)

  osc.start(ahora)
  osc.stop(ahora + duracion + 0.02)
  return osc
}

const SONIDOS = {
  clic: [{ tipo: 'triangle', duracion: 0.055, freqInicio: 620, freqFin: 780, volumen: 0.05 }],
  ataque: [
    { tipo: 'sawtooth', duracion: 0.12, freqInicio: 320, freqFin: 110, volumen: 0.07 },
    { tipo: 'triangle', inicio: 0.05, duracion: 0.09, freqInicio: 480, freqFin: 200, volumen: 0.05 },
  ],
  especial: [
    { tipo: 'triangle', duracion: 0.12, freqInicio: 392, freqFin: 587, volumen: 0.08 },
    { tipo: 'sawtooth', inicio: 0.06, duracion: 0.14, freqInicio: 587, freqFin: 880, volumen: 0.07 },
    { tipo: 'sine', inicio: 0.14, duracion: 0.18, freqInicio: 880, freqFin: 1174, volumen: 0.07 },
  ],
  impacto: [{ tipo: 'square', duracion: 0.11, freqInicio: 180, freqFin: 65, volumen: 0.06 }],
  eficaz: [
    { tipo: 'triangle', duracion: 0.09, freqInicio: 523, freqFin: 659, volumen: 0.08 },
    { tipo: 'triangle', inicio: 0.07, duracion: 0.14, freqInicio: 784, freqFin: 1046, volumen: 0.08 },
  ],
  defensa: [{ tipo: 'sine', duracion: 0.16, freqInicio: 300, freqFin: 450, volumen: 0.07 }],
  curacion: [
    { tipo: 'sine', duracion: 0.12, freqInicio: 440, freqFin: 587, volumen: 0.07 },
    { tipo: 'sine', inicio: 0.09, duracion: 0.16, freqInicio: 587, freqFin: 880, volumen: 0.07 },
  ],
  captura: [
    { tipo: 'sine', duracion: 0.1, freqInicio: 420, freqFin: 640, volumen: 0.07 },
    { tipo: 'sine', inicio: 0.12, duracion: 0.14, freqInicio: 640, freqFin: 960, volumen: 0.07 },
  ],
  victoria: [
    { tipo: 'triangle', duracion: 0.1, freqInicio: 523, freqFin: 523, volumen: 0.08 },
    { tipo: 'triangle', inicio: 0.1, duracion: 0.1, freqInicio: 659, freqFin: 659, volumen: 0.08 },
    { tipo: 'triangle', inicio: 0.2, duracion: 0.22, freqInicio: 784, freqFin: 1046, volumen: 0.08 },
  ],
  derrota: [
    { tipo: 'sawtooth', duracion: 0.14, freqInicio: 260, freqFin: 196, volumen: 0.06 },
    { tipo: 'sawtooth', inicio: 0.14, duracion: 0.22, freqInicio: 196, freqFin: 120, volumen: 0.06 },
  ],
  huida: [{ tipo: 'triangle', duracion: 0.16, freqInicio: 520, freqFin: 240, volumen: 0.06 }],
  viaje: [
    { tipo: 'sine', duracion: 0.1, freqInicio: 330, freqFin: 495, volumen: 0.06 },
    { tipo: 'sine', inicio: 0.08, duracion: 0.12, freqInicio: 495, freqFin: 660, volumen: 0.06 },
  ],
}

// Frase cumbiera en Re mayor inspirada en "Y la hierba se movía, se movía, se movía".
// Si en el futuro se prefiere usar un archivo propio (p. ej. MP3), puede sustituirse aquí sin afectar el resto del juego.
const DURACION_FRASE_HIERBA = 4.32

export const MELODIA_HIERBA = [
  // Melodía principal ("Y la hierba se movía, se movía, se movía")
  { tipo: 'triangle', inicio: 0.00, duracion: 0.15, freqInicio: 440.00, volumen: 0.065 }, // A4
  { tipo: 'triangle', inicio: 0.18, duracion: 0.15, freqInicio: 493.88, volumen: 0.065 }, // B4
  { tipo: 'triangle', inicio: 0.36, duracion: 0.16, freqInicio: 554.37, volumen: 0.070 }, // C#5
  { tipo: 'triangle', inicio: 0.54, duracion: 0.16, freqInicio: 659.25, volumen: 0.075 }, // E5
  { tipo: 'triangle', inicio: 0.72, duracion: 0.16, freqInicio: 659.25, volumen: 0.075 }, // E5
  { tipo: 'triangle', inicio: 0.90, duracion: 0.16, freqInicio: 739.99, volumen: 0.080 }, // F#5
  { tipo: 'triangle', inicio: 1.08, duracion: 0.18, freqInicio: 659.25, volumen: 0.075 }, // E5
  { tipo: 'triangle', inicio: 1.30, duracion: 0.24, freqInicio: 554.37, volumen: 0.075 }, // C#5

  { tipo: 'triangle', inicio: 1.62, duracion: 0.15, freqInicio: 493.88, volumen: 0.070 }, // B4
  { tipo: 'triangle', inicio: 1.80, duracion: 0.15, freqInicio: 554.37, volumen: 0.070 }, // C#5
  { tipo: 'triangle', inicio: 1.98, duracion: 0.18, freqInicio: 659.25, volumen: 0.075 }, // E5
  { tipo: 'triangle', inicio: 2.20, duracion: 0.24, freqInicio: 587.33, volumen: 0.080 }, // D5

  { tipo: 'triangle', inicio: 2.52, duracion: 0.15, freqInicio: 440.00, volumen: 0.070 }, // A4
  { tipo: 'triangle', inicio: 2.70, duracion: 0.15, freqInicio: 493.88, volumen: 0.070 }, // B4
  { tipo: 'triangle', inicio: 2.88, duracion: 0.15, freqInicio: 587.33, volumen: 0.075 }, // D5
  { tipo: 'triangle', inicio: 3.06, duracion: 0.18, freqInicio: 739.99, volumen: 0.080 }, // F#5
  { tipo: 'triangle', inicio: 3.28, duracion: 0.24, freqInicio: 587.33, volumen: 0.080 }, // D5

  // Adorno cumbiero de cierre en D mayor
  { tipo: 'triangle', inicio: 3.60, duracion: 0.14, freqInicio: 739.99, volumen: 0.065 }, // F#5
  { tipo: 'triangle', inicio: 3.78, duracion: 0.14, freqInicio: 783.99, volumen: 0.065 }, // G5
  { tipo: 'triangle', inicio: 3.96, duracion: 0.14, freqInicio: 880.00, volumen: 0.070 }, // A5
  { tipo: 'triangle', inicio: 4.14, duracion: 0.16, freqInicio: 739.99, volumen: 0.065 }, // F#5

  // Bajo cumbiero (A7 -> D)
  { tipo: 'sine', inicio: 0.00, duracion: 0.22, freqInicio: 110.00, volumen: 0.060 }, // A2
  { tipo: 'sine', inicio: 0.36, duracion: 0.18, freqInicio: 138.59, volumen: 0.050 }, // C#3
  { tipo: 'sine', inicio: 0.54, duracion: 0.20, freqInicio: 164.81, volumen: 0.055 }, // E3
  { tipo: 'sine', inicio: 0.72, duracion: 0.22, freqInicio: 110.00, volumen: 0.060 }, // A2
  { tipo: 'sine', inicio: 1.08, duracion: 0.18, freqInicio: 138.59, volumen: 0.050 }, // C#3
  { tipo: 'sine', inicio: 1.26, duracion: 0.20, freqInicio: 164.81, volumen: 0.055 }, // E3

  { tipo: 'sine', inicio: 1.44, duracion: 0.22, freqInicio: 146.83, volumen: 0.060 }, // D3
  { tipo: 'sine', inicio: 1.80, duracion: 0.18, freqInicio: 185.00, volumen: 0.050 }, // F#3
  { tipo: 'sine', inicio: 1.98, duracion: 0.20, freqInicio: 220.00, volumen: 0.055 }, // A3
  { tipo: 'sine', inicio: 2.16, duracion: 0.22, freqInicio: 146.83, volumen: 0.060 }, // D3
  { tipo: 'sine', inicio: 2.52, duracion: 0.18, freqInicio: 185.00, volumen: 0.050 }, // F#3
  { tipo: 'sine', inicio: 2.70, duracion: 0.20, freqInicio: 220.00, volumen: 0.055 }, // A3

  { tipo: 'sine', inicio: 2.88, duracion: 0.22, freqInicio: 146.83, volumen: 0.060 }, // D3
  { tipo: 'sine', inicio: 3.24, duracion: 0.18, freqInicio: 185.00, volumen: 0.050 }, // F#3
  { tipo: 'sine', inicio: 3.42, duracion: 0.20, freqInicio: 220.00, volumen: 0.055 }, // A3
  { tipo: 'sine', inicio: 3.60, duracion: 0.22, freqInicio: 146.83, volumen: 0.060 }, // D3
  { tipo: 'sine', inicio: 3.96, duracion: 0.18, freqInicio: 185.00, volumen: 0.050 }, // F#3
  { tipo: 'sine', inicio: 4.14, duracion: 0.16, freqInicio: 220.00, volumen: 0.055 }, // A3

  // Güiro rítmico suave en corcheas/contratiempo
  ...[0.00, 0.36, 0.54, 0.72, 1.08, 1.26, 1.44, 1.80, 1.98, 2.16, 2.52, 2.70, 2.88, 3.24, 3.42, 3.60, 3.96, 4.14].map(
    (inicio) => ({ tipo: 'triangle', inicio, duracion: 0.03, freqInicio: 2400, freqFin: 1400, volumen: 0.014 })
  ),
]

function programarFraseHierba(ctx, destino) {
  nodosHierba = []
  for (const nota of MELODIA_HIERBA) {
    nodosHierba.push(tocarTono(ctx, nota, destino))
  }
}

function iniciarSintetizadoHierba() {
  if (!sonidoActivo() || intervaloHierba !== null) return false
  try {
    const ctx = obtenerContextoAudio()
    if (!ctx) return false

    const ganancia = ctx.createGain()
    ganancia.gain.setValueAtTime(1, ctx.currentTime)
    ganancia.connect(ctx.destination)
    gananciaHierba = ganancia

    programarFraseHierba(ctx, ganancia)
    intervaloHierba = setInterval(() => {
      if (!sonidoActivo() || !gananciaHierba) {
        detenerCancionHierba()
        return
      }
      programarFraseHierba(ctx, gananciaHierba)
    }, DURACION_FRASE_HIERBA * 1000)

    return true
  } catch {
    detenerCancionHierba()
    return false
  }
}

/**
 * Inicia en bucle la canción de la hierba (/audio/hierba-se-movia.mp3 si existe,
 * o la melodía sintetizada como respaldo) mientras el Custodio esté junto a una mata.
 */
export function iniciarCancionHierba() {
  if (!sonidoActivo() || hierbaActiva) return false
  hierbaActiva = true

  if (typeof Audio !== 'undefined') {
    try {
      if (!audioHierba) {
        audioHierba = new Audio(RUTA_CANCION_HIERBA)
        audioHierba.loop = true
        audioHierba.volume = 0.55
        audioHierba.onerror = () => {
          if (hierbaActiva) iniciarSintetizadoHierba()
        }
      }
      audioHierba.currentTime = 0
      audioHierba.play().catch(() => {
        if (hierbaActiva) iniciarSintetizadoHierba()
      })
      return true
    } catch {
      // Continuar con el respaldo sintetizado.
    }
  }

  const iniciado = iniciarSintetizadoHierba()
  if (!iniciado) hierbaActiva = false
  return iniciado
}

/**
 * Detiene inmediatamente la cancioncita de la hierba con un desvanecimiento rápido.
 */
export function detenerCancionHierba() {
  hierbaActiva = false
  if (audioHierba) {
    try {
      audioHierba.pause()
      audioHierba.currentTime = 0
    } catch {
      // Ignorar errores al pausar el audio.
    }
  }

  if (intervaloHierba !== null) {
    clearInterval(intervaloHierba)
    intervaloHierba = null
  }

  const nodos = nodosHierba
  nodosHierba = []
  for (const osc of nodos) {
    try {
      osc.stop()
    } catch {
      // El oscilador ya pudo haber terminado.
    }
  }

  const ganancia = gananciaHierba
  gananciaHierba = null
  if (ganancia) {
    try {
      const ctx = ganancia.context
      const ahora = ctx.currentTime
      ganancia.gain.cancelScheduledValues(ahora)
      ganancia.gain.setValueAtTime(Math.max(0.0001, ganancia.gain.value), ahora)
      ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.06)
      setTimeout(() => {
        try {
          ganancia.disconnect()
        } catch {
          // Ignorar errores al desconectar.
        }
      }, 80)
    } catch {
      try {
        ganancia.disconnect()
      } catch {
        // Ignorar errores al desconectar.
      }
    }
  }
}

/**
 * Reproduce un efecto de sonido procedural si el audio está habilitado.
 */
export function reproducirSonido(tipo) {
  if (!sonidoActivo()) return
  const notas = SONIDOS[tipo]
  if (!notas) return
  try {
    const ctx = obtenerContextoAudio()
    if (!ctx) return
    for (const nota of notas) {
      tocarTono(ctx, nota)
    }
  } catch {
    // Ignorar errores de audio del navegador para no interrumpir el juego.
  }
}

/**
 * Alterna el estado del sonido en localStorage y devuelve el nuevo valor booleano.
 */
export function alternarSonido() {
  const nuevoEstado = !sonidoActivo()
  const storage = obtenerStorage()
  if (storage) {
    try {
      storage.setItem(CLAVE_SONIDO, nuevoEstado ? 'on' : 'off')
    } catch {
      // Ignorar errores de almacenamiento.
    }
  }
  if (!nuevoEstado) {
    detenerCancionHierba()
  } else {
    reproducirSonido('clic')
  }
  return nuevoEstado
}
