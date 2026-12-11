import { memo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import Portal from './Portal';
import { PALETTE } from '../theme';

const RADIUS = 5;
const TOP = 0.45;

const TREES = [
  { p: [-3.0, 1.1], s: 1, c: 0 },
  { p: [3.1, -0.6], s: 0.85, c: 1 },
  { p: [-2.3, -2.5], s: 0.75, c: 3 },
  { p: [2.6, 2.4], s: 0.95, c: 2 },
];
const LANTERNS = [[-0.95, 1.2], [0.95, 1.2], [-0.95, -1.4], [0.95, -1.4]];
const ROCKS = [{ p: [3.7, 1.1], s: 0.32 }, { p: [-3.7, -0.9], s: 0.26 }, { p: [1.2, -3.6], s: 0.22 }];
const RIM_SEGMENTS = 20;

function Tree({ p, s, c }) {
  return (
    <group position={[p[0], TOP, p[1]]} scale={s}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 1.6, 6]} />
        <meshStandardMaterial color={PALETTE.bark} roughness={1} />
      </mesh>
      <mesh position={[0, 2.2, 0]} rotation={[0.3, c, 0]} scale={[1.25, 1.1, 1.25]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={PALETTE.foliage[c]} flatShading roughness={0.9} />
      </mesh>
    </group>
  );
}

function Lantern({ p }) {
  return (
    <group position={[p[0], TOP, p[1]]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.9, 6]} />
        <meshStandardMaterial color={PALETTE.ink} roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.16, 0.2, 0.16]} />
        <meshStandardMaterial color="#fff0d6" emissive="#ffc98a" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

/*
 * Isla flotante. Se monta una sola vez y permanece en el mundo físico:
 * entrar o salir solo mueve a la bola, nunca crea ni destruye colliders.
 */
function Island({ pillar, active, detailed }) {
  return (
    <group position={pillar.islandPosition} rotation={[0, pillar.islandRotation, 0]}>
      <RigidBody type="fixed" colliders={false} friction={1} restitution={0.15}>
        <CylinderCollider args={[0.25, RADIUS]} position={[0, TOP - 0.25, 0]} />
        {/* Anillo de colliders: la bola no puede caerse por el borde. */}
        {Array.from({ length: RIM_SEGMENTS }, (_, i) => {
          const a = (i / RIM_SEGMENTS) * Math.PI * 2;
          return (
            <CuboidCollider
              key={i}
              args={[0.85, 1.4, 0.15]}
              position={[Math.cos(a) * (RADIUS + 0.05), TOP + 1.4, Math.sin(a) * (RADIUS + 0.05)]}
              rotation={[0, -a + Math.PI / 2, 0]}
            />
          );
        })}
        {TREES.map((t) => (
          <CylinderCollider key={t.p.join()} args={[1, 0.22 * t.s]} position={[t.p[0], TOP + 1, t.p[1]]} />
        ))}
        <Portal pillar={pillar} active={active} />
      </RigidBody>

      {/* Superficie, capa de tierra y base de roca invertida. */}
      <mesh position={[0, TOP - 0.15, 0]} receiveShadow>
        <cylinderGeometry args={[RADIUS, RADIUS - 0.15, 0.3, 48]} />
        <meshStandardMaterial color={PALETTE.islandGrass} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[RADIUS - 0.15, RADIUS - 0.7, 0.8, 14]} />
        <meshStandardMaterial color={PALETTE.earth} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, -2.6, 0]} rotation={[Math.PI, 0.3, 0]}>
        <coneGeometry args={[RADIUS - 0.7, 3.9, 10, 2]} />
        <meshStandardMaterial color="#9a8468" flatShading roughness={1} />
      </mesh>
      <mesh position={[1.4, -1.8, 1.0]} rotation={[Math.PI, 1, 0]}>
        <coneGeometry args={[1.6, 3.2, 7]} />
        <meshStandardMaterial color="#8c775d" flatShading roughness={1} />
      </mesh>

      {/* Borde de piedra y camino hacia el arco. */}
      <mesh position={[0, TOP + 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[RADIUS - 0.1, 0.13, 6, 64]} />
        <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.9} />
      </mesh>
      <mesh position={[0, TOP + 0.005, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.3, 6]} />
        <meshStandardMaterial color={PALETTE.stone} roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {detailed && (
        <>
          {TREES.map((t) => <Tree key={t.p.join()} {...t} />)}
          {LANTERNS.map((p) => <Lantern key={p.join()} p={p} />)}
          {ROCKS.map((r) => (
            <mesh key={r.p.join()} position={[r.p[0], TOP + r.s * 0.5, r.p[1]]} scale={r.s} castShadow>
              <dodecahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={PALETTE.stoneDark} flatShading roughness={1} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}

export default memo(Island);
