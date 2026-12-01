export class ErrorAplicacion extends Error {
    constructor(tipo, mensaje, detalles) {
        super(mensaje)
        this.name = 'ErrorAplicacion'
        this.tipo = tipo
        this.detalles = detalles
    }
}
