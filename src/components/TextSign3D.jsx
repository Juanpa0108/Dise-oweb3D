import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 96px "Segoe UI", Arial, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#431407';
  ctx.strokeText('PORTAFOLIO WEB 3D', 512, 128);

  const gradient = ctx.createLinearGradient(0, 30, 0, 220);
  gradient.addColorStop(0, '#fff7ed');
  gradient.addColorStop(0.35, '#fdba74');
  gradient.addColorStop(1, '#ef4444');
  ctx.shadowColor = '#fb7185';
  ctx.shadowBlur = 28;
  ctx.fillStyle = gradient;
  ctx.fillText('PORTAFOLIO WEB 3D', 512, 128);
  ctx.shadowBlur = 0;
  ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('Explora · Interactúa · Descubre', 512, 200);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function TextSign3D() {
  const signRef = useRef();
  const texture = useMemo(() => createSignTexture(), []);

  useFrame((state) => {
    if (!signRef.current) return;
    signRef.current.position.y = 5.1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
    signRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
  });

  return (
    <group>
      <mesh position={[0, 5.1, -4.25]} receiveShadow>
        <boxGeometry args={[13.1, 3.1, 0.16]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh position={[0, 5.1, -4.16]}>
        <boxGeometry args={[12.8, 2.8, 0.04]} />
        <meshStandardMaterial color="#fb7185" emissive="#f97316" emissiveIntensity={0.35} roughness={0.3} metalness={0.4} />
      </mesh>

      <pointLight position={[0, 5.2, -2.2]} color="#fb7185" intensity={10} distance={22} decay={2} />

      {[-6.5, 6.5, -2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 6.45, -4.0]}>
          <sphereGeometry args={[0.12, 10, 8]} />
          <meshStandardMaterial color="#fff7ed" emissive="#fbbf24" emissiveIntensity={2.6} />
        </mesh>
      ))}

      <mesh ref={signRef} position={[0, 5.1, -4]} castShadow>
        <boxGeometry args={[12.4, 2.4, 0.34]} />
        <meshStandardMaterial attach="material-0" color="#7c2d12" roughness={0.35} metalness={0.55} />
        <meshStandardMaterial attach="material-1" color="#7c2d12" roughness={0.35} metalness={0.55} />
        <meshStandardMaterial attach="material-2" color="#9a3412" roughness={0.35} metalness={0.55} />
        <meshStandardMaterial attach="material-3" color="#431407" roughness={0.35} metalness={0.55} />
        <meshStandardMaterial attach="material-4" map={texture} transparent alphaTest={0.04} roughness={0.25} metalness={0.3} emissive="#9f1239" emissiveIntensity={0.18} />
        <meshStandardMaterial attach="material-5" map={texture} transparent alphaTest={0.04} roughness={0.25} metalness={0.3} emissive="#9f1239" emissiveIntensity={0.18} />
      </mesh>
    </group>
  );
}
