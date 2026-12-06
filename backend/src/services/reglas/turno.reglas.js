export const elegirAccionSalvaje = rng => rng() < 0.75 ? 'ATAQUE' : 'DEFENSA'

export function aplicarGuardia(golpe, accionDefensor) {
    return accionDefensor === 'DEFENSA' ? { ...golpe, daño: Math.ceil(golpe.daño / 2) } : golpe
}
