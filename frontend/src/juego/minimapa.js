export function encuadreMinimapa(x, y) {
  return {
    x: Math.max(0, Math.min(480, x - 240)),
    y: Math.max(0, Math.min(320, y - 160)),
  }
}
