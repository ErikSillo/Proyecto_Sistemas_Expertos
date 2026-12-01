const ventajas = Object.freeze({ ASCUA: 'RAIZ', RAIZ: 'VENDAVAL', VENDAVAL: 'CORRIENTE', CORRIENTE: 'ASCUA' })
export const MULTIPLICADOR_VENTAJA = 1.5
export const MULTIPLICADOR_DESVENTAJA = 0.75

export function multiplicadorElemental(atacante, defensor) {
    if (ventajas[atacante] === defensor) return MULTIPLICADOR_VENTAJA
    if (ventajas[defensor] === atacante) return MULTIPLICADOR_DESVENTAJA
    return 1
}
