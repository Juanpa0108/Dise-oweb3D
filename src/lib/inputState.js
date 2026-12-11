// Estado de entrada táctil compartido con la física de la esfera.
// Es un objeto mutable a propósito: se lee dentro de `useFrame` (60 fps)
// sin provocar renders de React. El teclado va por <KeyboardControls>;
// el jugador combina ambas fuentes.
export const movement = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  jump: false,
};

export function setMovement(direction, active) {
  if (direction in movement) {
    movement[direction] = active;
  }
}

export function resetMovement() {
  for (const key in movement) movement[key] = false;
}
