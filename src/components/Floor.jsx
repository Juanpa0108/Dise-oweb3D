import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PALETTE } from '../theme';
import { prefersReducedMotion } from '../lib/motion';

export const ARENA_HALF = 20;
const PLAZA_RADIUS = 14;

const hash = (n) => {
  const r = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return r - Math.floor(r);
};

/* ---------- Terreno: plano con variación de color por vértice (sin texturas) ---------- */
function useMeadowGeometry() {
  return useMemo(() => {
    const geometry = new THREE.CircleGeometry(220, 72, 0, Math.PI * 2);
    geometry.rotateX(-Math.PI / 2);
    const pos = geometry.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const a = new THREE.Color(PALETTE.meadowDark);
    const b = new THREE.Color(PALETTE.meadowLight);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const n = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.5 + Math.sin((x + z) * 0.041) * 0.5;
      c.copy(a).lerp(b, 0.5 + n * 0.5);
      c.toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  }, []);
}

/* ---------- Árboles instanciados: copas facetadas otoñales y cipreses ---------- */
const ROUND_TREES = [];
const CYPRESSES = [];
for (let i = 0; i < 26; i += 1) {
  const angle = (i / 26) * Math.PI * 2 + hash(i) * 0.15;
  const radius = 27 + hash(i + 7) * 14;
  ROUND_TREES.push({ x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, s: 1.1 + hash(i + 3) * 0.8, c: i % PALETTE.foliage.length });
}
// Cuatro árboles dentro de la arena, en las esquinas (tienen collider).
const INNER_TREES = [[-16.5, -16.5], [16.5, -16.5], [-16.5, 16.5], [16.5, 16.5]];
INNER_TREES.forEach(([x, z], i) => ROUND_TREES.push({ x, z, s: 1.25, c: (i * 2) % PALETTE.foliage.length }));
// Cipreses alineados por fuera del muro: aportan un ritmo formal.
for (let side = 0; side < 4; side += 1) {
  for (let k = -3; k <= 3; k += 1) {
    const t = k * 5.4;
    const d = ARENA_HALF + 2.6;
    const [x, z] = [[t, -d], [t, d], [-d, t], [d, t]][side];
    CYPRESSES.push({ x, z, s: 0.9 + hash(side * 10 + k + 50) * 0.3 });
  }
}

function Trees({ quality }) {
  const trunks = useRef();
  const crowns = useRef();
  const cypress = useRef();
  const trees = useMemo(
    () => (quality === 'high' ? ROUND_TREES : ROUND_TREES.filter((_, i) => i % 2 === 0 || i >= 26)),
    [quality]
  );

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const color = new THREE.Color();
    trees.forEach((t, i) => {
      d.position.set(t.x, 0.9 * t.s, t.z);
      d.rotation.set(0, 0, 0);
      d.scale.set(t.s, t.s, t.s);
      d.updateMatrix();
      trunks.current.setMatrixAt(i, d.matrix);
      d.position.set(t.x, 2.55 * t.s, t.z);
      d.rotation.set(hash(i) * 0.5, i * 1.7, 0);
      d.scale.set(1.45 * t.s, 1.3 * t.s, 1.45 * t.s);
      d.updateMatrix();
      crowns.current.setMatrixAt(i, d.matrix);
      crowns.current.setColorAt(i, color.set(PALETTE.foliage[t.c]));
    });
    trunks.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceColor.needsUpdate = true;

    CYPRESSES.forEach((t, i) => {
      d.position.set(t.x, 2.7 * t.s, t.z);
      d.rotation.set(0, i, 0);
      d.scale.set(0.75 * t.s, 2.9 * t.s, 0.75 * t.s);
      d.updateMatrix();
      cypress.current.setMatrixAt(i, d.matrix);
    });
    cypress.current.instanceMatrix.needsUpdate = true;
  }, [trees]);

  return (
    <>
      <instancedMesh ref={trunks} args={[null, null, trees.length]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.8, 6]} />
        <meshStandardMaterial color={PALETTE.bark} roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[null, null, trees.length]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={cypress} args={[null, null, CYPRESSES.length]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={PALETTE.cypress} flatShading roughness={0.95} />
      </instancedMesh>
      <RigidBody type="fixed" colliders={false}>
        {INNER_TREES.map(([x, z]) => (
          <CylinderCollider key={`${x}${z}`} args={[1.5, 0.3]} position={[x, 1.5, z]} />
        ))}
      </RigidBody>
    </>
  );
}

/* ---------- Hierba: matas discretas fuera de la plaza ---------- */
const TUFTS = [];
for (let i = 0; TUFTS.length < 110 && i < 600; i += 1) {
  const x = (hash(i + 1) - 0.5) * (ARENA_HALF * 2 - 2);
  const z = (hash(i + 401) - 0.5) * (ARENA_HALF * 2 - 2);
  if (Math.hypot(x, z) < PLAZA_RADIUS + 0.8) continue;
  TUFTS.push({ x, z, s: 0.6 + hash(i + 801) * 0.7 });
}

function Tufts() {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const color = new THREE.Color();
    TUFTS.forEach((t, i) => {
      d.position.set(t.x, 0.18 * t.s, t.z);
      d.rotation.set(0, i * 1.3, 0);
      d.scale.set(t.s, t.s, t.s);
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
      ref.current.setColorAt(i, color.set([PALETTE.meadowDark, '#9c9466', '#b3a77a'][i % 3]));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[null, null, TUFTS.length]}>
      <coneGeometry args={[0.13, 0.4, 4]} />
      <meshLambertMaterial flatShading />
    </instancedMesh>
  );
}

/* ---------- Muro perimetral bajo de piedra (collider alto e invisible) ---------- */
function Parapet() {
  const sides = [
    { pos: [0, 0, -ARENA_HALF], size: [ARENA_HALF * 2 + 0.7, 0.7] },
    { pos: [0, 0, ARENA_HALF], size: [ARENA_HALF * 2 + 0.7, 0.7] },
    { pos: [-ARENA_HALF, 0, 0], size: [0.7, ARENA_HALF * 2 + 0.7] },
    { pos: [ARENA_HALF, 0, 0], size: [0.7, ARENA_HALF * 2 + 0.7] },
  ];
  return (
    <RigidBody type="fixed" colliders={false} friction={0.4} restitution={0.3}>
      {sides.map(({ pos, size }, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[size[0], 0.7, size[1]]} />
            <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.76, 0]} receiveShadow>
            <boxGeometry args={[size[0] + 0.12, 0.12, size[1] + 0.12]} />
            <meshStandardMaterial color={PALETTE.stone} roughness={0.85} />
          </mesh>
          <CuboidCollider args={[size[0] / 2, 2.5, size[1] / 2]} position={[0, 2.5, 0]} />
        </group>
      ))}
    </RigidBody>
  );
}

/* ---------- Escultura central: anillos de bronce que giran despacio ---------- */
function Armillary() {
  const rings = useRef([]);
  useFrame((state) => {
    const t = prefersReducedMotion ? 4 : state.clock.elapsedTime;
    rings.current.forEach((ring, i) => {
      if (!ring) return;
      ring.rotation.x = Math.sin(t * 0.12 + i) * 0.9 + i * 0.6;
      ring.rotation.y = t * (0.08 + i * 0.035);
    });
  });
  return (
    <group position={[0, 1.75, 0]}>
      {[1.05, 0.82, 0.6].map((r, i) => (
        <mesh key={r} ref={(el) => { rings.current[i] = el; }} castShadow>
          <torusGeometry args={[r, 0.035, 10, 72]} />
          <meshStandardMaterial color={PALETTE.bronze} metalness={0.75} roughness={0.35} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.2, 24, 16]} />
        <meshStandardMaterial color="#f3e3c8" emissive="#f1c98f" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function Floor({ quality = 'high' }) {
  const meadow = useMeadowGeometry();

  return (
    <>
      <RigidBody type="fixed" colliders={false} friction={1} restitution={0.1}>
        <CuboidCollider args={[ARENA_HALF, 0.5, ARENA_HALF]} position={[0, -0.5, 0]} />
      </RigidBody>

      <mesh geometry={meadow} receiveShadow>
        <meshLambertMaterial vertexColors />
      </mesh>

      {/* Plaza: disco de piedra con anillos de bronce incrustados. */}
      <group position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh receiveShadow>
          <circleGeometry args={[PLAZA_RADIUS, 96]} />
          <meshStandardMaterial color={PALETTE.stone} roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
        <mesh receiveShadow position={[0, 0, 0.004]}>
          <ringGeometry args={[PLAZA_RADIUS - 0.5, PLAZA_RADIUS, 96]} />
          <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
        {[3.2, 3.35, 7.6, 13.3].map((r) => (
          <mesh key={r} position={[0, 0, 0.006]}>
            <ringGeometry args={[r, r + 0.06, 128]} />
            <meshStandardMaterial color={PALETTE.bronze} metalness={0.5} roughness={0.5} polygonOffset polygonOffsetFactor={-3} />
          </mesh>
        ))}
        <mesh receiveShadow position={[0, 0, 0.005]}>
          <circleGeometry args={[3.2, 64]} />
          <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>

      {/* Pedestal central bajo la escultura (con collider). */}
      <RigidBody type="fixed" colliders={false}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.4, 0.4, 40]} />
          <meshStandardMaterial color={PALETTE.stone} roughness={0.85} />
        </mesh>
        <CylinderCollider args={[0.2, 1.4]} position={[0, 0.2, 0]} />
      </RigidBody>
      <Armillary />

      <Parapet />
      <Trees quality={quality} />
      {quality === 'high' && <Tufts />}
    </>
  );
}
