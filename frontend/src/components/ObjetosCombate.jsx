export default function ObjetosCombate({ objetos, seleccionado, alSeleccionar, ocupado }) {
  if (!objetos.length) return <p className="objetos-combate__vacio">No tienes objetos para usar en este turno.</p>

  return <fieldset className="objetos-combate" disabled={ocupado}>
    <legend>Objetos</legend>
    <div className="objetos-combate__fichas">
      {objetos.map(objeto => (
        <button
          key={objeto.codigo}
          type="button"
          className="objeto-combate"
          aria-pressed={seleccionado === objeto.codigo}
          onClick={() => alSeleccionar(objeto.codigo)}
        >
          <span className="objeto-combate__cantidad">×{objeto.cantidad}</span>
          <span className={`objeto-combate__icono objeto-combate__icono--${objeto.tipo.toLowerCase()}`} aria-hidden="true" />
          <span>{objeto.nombre}</span>
        </button>
      ))}
    </div>
  </fieldset>
}
