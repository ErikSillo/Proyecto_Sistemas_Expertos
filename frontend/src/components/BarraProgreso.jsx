// Componente reutilizable: vitalidad del Custodio, HP de criaturas o experiencia.
// Se usará también en la vista de Encuentro y en la de Equipo.
import './BarraProgreso.css';

const UMBRAL_CRITICO = 0.25;

export default function BarraProgreso({ etiqueta, valor, maximo, variante = 'vida', compacta = false }) {
  const proporcion = maximo > 0 ? Math.min(Math.max(valor / maximo, 0), 1) : 0;
  const esCritica = variante === 'vida' && proporcion <= UMBRAL_CRITICO;
  const clases = [
    'barra',
    `barra--${variante}`,
    esCritica ? 'barra--critica' : '',
    compacta ? 'barra--compacta' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={clases}>
      <div className="barra__cabecera">
        <span>{etiqueta}</span>
        <span className="barra__cifra">{valor} / {maximo}</span>
      </div>
      <div
        className="barra__pista"
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={maximo}
        aria-valuenow={valor}
      >
        <div className="barra__relleno" style={{ width: `${proporcion * 100}%` }} />
      </div>
    </div>
  );
}
