import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { PALETTE } from '../theme';
import { exitIsland } from '../state/actions';
import { world } from '../state/store';
import { prefersReducedMotion } from '../lib/motion';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5, 0.42);
    float d = length(p * vec2(1.0, 0.8));
    float swirl = sin(atan(p.y, p.x) * 3.0 + d * 16.0 - uTime * 1.1) * 0.5 + 0.5;
    float edge = smoothstep(0.0, 0.1, vUv.x) * smoothstep(0.0, 0.1, 1.0 - vUv.x)
               * smoothstep(0.0, 0.06, vUv.y) * smoothstep(0.0, 0.08, 1.0 - vUv.y);
    vec3 cream = vec3(1.0, 0.93, 0.8);
    vec3 col = mix(uColor, cream, 0.3 + swirl * 0.25 + (1.0 - d) * 0.25);
    gl_FragColor = vec4(col, (0.5 + swirl * 0.22) * edge);
  }
`;

const LOCAL_POSITION = new THREE.Vector3(0, 0.45, -3.3);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/*
 * Arco de piedra con una membrana de luz. Vive dentro del RigidBody fijo de la
 * isla (sus columnas son colliders) y solo comprueba al jugador si la isla está activa.
 */
export default function Portal({ pillar, active }) {
  const materialRef = useRef();
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(pillar.color) },
  }), [pillar.color]);

  const center = useMemo(() => {
    const local = LOCAL_POSITION.clone().add(new THREE.Vector3(0, 1.2, 0));
    local.applyAxisAngle(Y_AXIS, pillar.islandRotation);
    return local.add(new THREE.Vector3(...pillar.islandPosition));
  }, [pillar]);

  useFrame((_, dt) => {
    if (materialRef.current && !prefersReducedMotion) materialRef.current.uniforms.uTime.value += dt;
    if (!active || performance.now() < world.portalReadyAt) return;
    const p = world.playerPos;
    if (Math.hypot(p.x - center.x, p.z - center.z) < 0.85 && Math.abs(p.y - center.y) < 1.7) exitIsland();
  });

  return (
    <group position={LOCAL_POSITION}>
      {[-1.15, 1.15].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.6, 0.24, 0.66]} />
            <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.4, 2.2, 0.46]} />
            <meshStandardMaterial color={PALETTE.stone} roughness={0.85} />
          </mesh>
          <CuboidCollider args={[0.3, 1.3, 0.33]} position={[0, 1.3, 0]} />
        </group>
      ))}
      <mesh position={[0, 2.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.36, 0.62]} />
        <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.12, 0]} castShadow>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color={pillar.color} emissive={pillar.color} emissiveIntensity={0.35} flatShading roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <planeGeometry args={[1.9, 2.4]} />
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
