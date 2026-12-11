import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { world } from '../state/store';
import { PALETTE, SUN_DIRECTION } from '../theme';

const SUN_DISTANCE = 40;

/*
 * Una sola luz direccional (sol de tarde) que acompaña al jugador:
 * el mapa de sombras cubre solo la zona visible y sirve igual en la plaza
 * que en las islas. Sin luces puntuales (son caras en cada fragmento).
 */
export default function Lights({ quality = 'high' }) {
  const high = quality === 'high';
  const sunRef = useRef();

  useFrame(() => {
    const sun = sunRef.current;
    if (!sun) return;
    // Se ajusta a una rejilla para evitar el "parpadeo" de las sombras al moverse.
    const x = Math.round(world.playerPos.x / 2) * 2;
    const y = Math.round(world.playerPos.y / 2) * 2;
    const z = Math.round(world.playerPos.z / 2) * 2;
    sun.target.position.set(x, y, z);
    sun.position.set(x + SUN_DIRECTION.x * SUN_DISTANCE, y + SUN_DIRECTION.y * SUN_DISTANCE, z + SUN_DIRECTION.z * SUN_DISTANCE);
    sun.target.updateMatrixWorld();
  });

  return (
    <>
      <hemisphereLight args={[PALETTE.skyLight, PALETTE.groundLight, 1.15]} />
      <directionalLight
        ref={sunRef}
        color={PALETTE.sun}
        intensity={2.4}
        castShadow={high}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={5}
        shadow-camera-far={90}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}
