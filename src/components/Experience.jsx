import { PerformanceMonitor, Sparkles } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import Lights from './Lights';
import Floor from './Floor';
import ShowcaseGroup from './ShowcaseGroup';
import Island from './Island';
import Player from './Player';
import WorldSky from './WorldSky';
import CameraRig from './CameraRig';
import { pillars } from '../data/pillars';
import { getState, setState, useStore } from '../state/store';
import { PALETTE } from '../theme';
import { prefersReducedMotion } from '../lib/motion';

let autoDowngraded = false;
const handleDecline = () => {
  // Solo una vez y con la experiencia ya iniciada (la carga inicial no cuenta).
  if (autoDowngraded || !getState().started) return;
  autoDowngraded = true;
  setState({ quality: 'low' });
};

export default function Experience() {
  const quality = useStore((s) => s.quality);
  const paused = useStore((s) => s.paused);
  const activeId = useStore((s) => s.activePillarId);
  const high = quality === 'high';

  return (
    <>
      {/* Si el equipo no mantiene la tasa de cuadros, baja la calidad sola. */}
      <PerformanceMonitor onDecline={handleDecline} />

      <WorldSky quality={quality} />
      <fog attach="fog" args={[PALETTE.fog, 30, high ? 175 : 125]} />
      <Lights quality={quality} />
      <CameraRig />

      {high && !prefersReducedMotion && (
        <Sparkles count={36} scale={[34, 7, 34]} position={[0, 3.5, 0]} size={2.4} speed={0.18} opacity={0.4} color="#fff1d6" noise={0.6} />
      )}

      {/* La física corre antes que el resto de useFrame: la cámara lee siempre
          la posición ya actualizada de la bola (sin tirones). */}
      <Physics gravity={[0, -16, 0]} paused={paused} updatePriority={-50}>
        <Floor quality={quality} />
        <ShowcaseGroup />
        {pillars.map((pillar) => (
          <Island key={pillar.id} pillar={pillar} active={activeId === pillar.id} detailed={high || activeId === pillar.id} />
        ))}
        <Player />
      </Physics>
    </>
  );
}
