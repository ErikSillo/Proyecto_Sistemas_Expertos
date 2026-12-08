export const CLAVE_SONIDO = 'vaelthyra.sonido'

let contextoAudio = null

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

function tocarTono(ctx, { tipo = 'sine', inicio = 0, duracion = 0.1, freqInicio = 440, freqFin = freqInicio, volumen = 0.08 }) {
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
  ganancia.connect(ctx.destination)

  osc.start(ahora)
  osc.stop(ahora + duracion + 0.02)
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
  if (nuevoEstado) {
    reproducirSonido('clic')
  }
  return nuevoEstado
}
