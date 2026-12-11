import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PALETTE, SERIF } from '../theme';
import { enterIsland } from '../state/actions';
import { getState } from '../state/store';
import { prefersReducedMotion } from '../lib/motion';

function createPlaqueTexture(pillar) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3d3229';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(214, 190, 150, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c9b08a';
  ctx.font = `italic 30px ${SERIF}`;
  ctx.fillText(pillar.number, 256, 62);

  ctx.fillStyle = '#f1e7d8';
  let size = 46;
  ctx.font = `${size}px ${SERIF}`;
  while (ctx.measureText(pillar.title).width > 440 && size > 28) {
    size -= 2;
    ctx.font = `${size}px ${SERIF}`;
  }
  ctx.fillText(pillar.title, 256, 128);

  ctx.fillStyle = 'rgba(214, 190, 150, 0.8)';
  ctx.font = `20px ${SERIF}`;
  ctx.fillText(pillar.tag.toUpperCase().split('').join(String.fromCharCode(8202)), 256, 192);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export default function InfoPillar({ pillar }) {
  const gemRef = useRef();
  const haloRef = useRef();
  const [hovered, setHovered] = useState(false);
  const plaque = useMemo(() => createPlaqueTexture(pillar), [pillar]);
  const glow = useRef(0);

  // La plaqueta mira hacia el centro de la plaza.
  const facing = Math.atan2(-pillar.position[0], -pillar.position[2]);

  useFrame((state, dt) => {
    const near = getState().nearPillarId === pillar.id;
    const target = near || hovered ? 1 : 0;
    glow.current += (target - glow.current) * Math.min(1, dt * 4);
    const t = prefersReducedMotion ? 0 : state.clock.elapsedTime;
    if (gemRef.current) {
      if (!prefersReducedMotion) gemRef.current.rotation.y += dt * (0.25 + glow.current * 0.5);
      gemRef.current.position.y = 2.55 + Math.sin(t * 0.8 + pillar.angle) * 0.08 + glow.current * 0.15;
      gemRef.current.material.emissiveIntensity = 0.08 + glow.current * 0.55;
    }
    if (haloRef.current) haloRef.current.material.opacity = glow.current * 0.55;
  });

  return (
    <group position={pillar.position} rotation={[0, facing, 0]}>
      <RigidBody type="fixed" colliders={false} friction={0.5} restitution={0.35}>
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.35, 0.24, 40]} />
          <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.82, 0.92, 1.2, 40]} />
          <meshStandardMaterial color={PALETTE.stone} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.47, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.0, 0.95, 0.1, 40]} />
          <meshStandardMaterial color={PALETTE.stoneShade} roughness={0.85} />
        </mesh>
        <CylinderCollider args={[0.76, 1.05]} position={[0, 0.76, 0]} />
        <CuboidCollider args={[0.75, 0.375, 0.05]} position={[0, 0.42, 1.38]} rotation={[-0.95, 0, 0]} />
      </RigidBody>

      {/* Plaqueta de bronce inclinada, legible al acercarse. */}
      <mesh position={[0, 0.42, 1.38]} rotation={[-0.95, 0, 0]} castShadow>
        <boxGeometry args={[1.5, 0.75, 0.05]} />
        <meshStandardMaterial attach="material-0" color={PALETTE.ink} />
        <meshStandardMaterial attach="material-1" color={PALETTE.ink} />
        <meshStandardMaterial attach="material-2" color={PALETTE.ink} />
        <meshStandardMaterial attach="material-3" color={PALETTE.ink} />
        <meshStandardMaterial attach="material-4" map={plaque} roughness={0.6} metalness={0.2} />
        <meshStandardMaterial attach="material-5" color={PALETTE.ink} />
      </mesh>

      {/* Pieza facetada en el color del proyecto: el único acento de color. */}
      <mesh
        ref={gemRef}
        position={[0, 2.55, 0]}
        castShadow
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
        onClick={(e) => { e.stopPropagation(); enterIsland(pillar.id); }}
      >
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={pillar.color} emissive={pillar.color} emissiveIntensity={0.08} roughness={0.35} metalness={0.15} flatShading />
      </mesh>

      <mesh ref={haloRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.7, 64]} />
        <meshBasicMaterial color={pillar.color} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
