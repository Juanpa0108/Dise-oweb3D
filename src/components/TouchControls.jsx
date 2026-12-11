import { useEffect } from 'react';
import { resetMovement, setMovement } from '../lib/inputState';

const DIRECTIONS = [
  { key: 'forward', label: 'Mover hacia adelante', area: 'up', glyph: '↑' },
  { key: 'left', label: 'Mover a la izquierda', area: 'left', glyph: '←' },
  { key: 'backward', label: 'Mover hacia atrás', area: 'down', glyph: '↓' },
  { key: 'right', label: 'Mover a la derecha', area: 'right', glyph: '→' },
];

function PadButton({ action, label, className, children }) {
  const start = (event) => {
    event.preventDefault();
    setMovement(action, true);
  };
  const stop = () => setMovement(action, false);

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setMovement(action, true);
        }
      }}
      onKeyUp={(event) => {
        if (event.key === 'Enter' || event.key === ' ') stop();
      }}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}

/**
 * Controles para pantallas táctiles (y para cualquiera sin teclado físico).
 * Escriben en el mismo estado que lee la física de la esfera.
 */
export default function TouchControls() {
  useEffect(() => resetMovement, []);

  return (
    <>
      <div className="touch-pad" role="group" aria-label="Controles de movimiento de la esfera">
        {DIRECTIONS.map((direction) => (
          <PadButton
            key={direction.key}
            action={direction.key}
            label={direction.label}
            className={`touch-pad__btn touch-pad__btn--${direction.area}`}
          >
            {direction.glyph}
          </PadButton>
        ))}
      </div>
      <PadButton action="jump" label="Saltar" className="touch-jump">Saltar</PadButton>
    </>
  );
}
