export async function consultarSalud() {
    const respuesta = await fetch('/api/salud')
    return respuesta.json()
}
