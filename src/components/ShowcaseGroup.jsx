import { useFrame } from '@react-three/fiber';
import InfoPillar from './InfoPillar';
import { pillars } from '../data/pillars';
import { getState, setState, world } from '../state/store';

const NEAR_DISTANCE = 3.6;

/* Detecta el pilar más cercano: solo actualiza el estado cuando cambia. */
function Proximity() {
  useFrame(() => {
    const { activePillarId, nearPillarId } = getState();
    let nearest = null;
    if (!activePillarId && world.playerPos.y < 4) {
      let best = NEAR_DISTANCE;
      for (const pillar of pillars) {
        const d = Math.hypot(world.playerPos.x - pillar.position[0], world.playerPos.z - pillar.position[2]);
        if (d < best) { best = d; nearest = pillar.id; }
      }
    }
    if (nearest !== nearPillarId) setState({ nearPillarId: nearest });
  });
  return null;
}

export default function ShowcaseGroup() {
  return (
    <group>
      {pillars.map((pillar) => (
        <InfoPillar key={pillar.id} pillar={pillar} />
      ))}
      <Proximity />
    </group>
  );
}
