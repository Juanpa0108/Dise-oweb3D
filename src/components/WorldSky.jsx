import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE, SUN_DIRECTION } from '../theme';

const hash = (n) => {
  const r = Math.sin(n * 127.1) * 43758.5453;
  return r - Math.floor(r);
};

const CLOUDS = Array.from({ length: 11 }, (_, cloud) => {
  const angle = cloud * 2.399 + 0.4;
  const radius = 70 + hash(cloud + 3) * 70;
  return Array.from({ length: 5 }, (_, puff) => ({
    position: [
      Math.cos(angle) * radius + (puff - 2) * 4.2,
      38 + hash(cloud) * 18 + (puff === 2 ? 1.5 : 0),
      Math.sin(angle) * radius + hash(cloud * 9 + puff) * 3,
    ],
    scale: [6 + hash(cloud + puff) * 3, 1.9 + (puff % 2) * 0.7, 4],
  }));
}).flat();

const HILLS = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + hash(i) * 0.2;
  const radius = 150 + hash(i + 40) * 40;
  const height = 7 + hash(i + 80) * 11;
  const width = 26 + hash(i + 120) * 18;
  return {
    position: [Math.cos(angle) * radius, height / 2 - 3, Math.sin(angle) * radius],
    scale: [width, height, width * 0.8],
    // Tonos de bruma: lejanía por perspectiva atmosférica.
    color: ['#c4b597', '#b8aa8a', '#cdbfa2'][i % 3],
  };
});

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    // Cúpula centrada en la cámara: solo importa la dirección.
    vDir = position;
    vec4 pos = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = pos.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uGlow;
  uniform vec3 uSunDir;
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.18, h));
    col = mix(col, uTop, smoothstep(0.15, 0.85, h));
    float sun = max(dot(dir, uSunDir), 0.0);
    col += uGlow * (pow(sun, 8.0) * 0.35 + pow(sun, 64.0) * 0.5);
    col = mix(col, vec3(1.0, 0.97, 0.9), smoothstep(0.9965, 0.9985, sun));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function WorldSky({ quality = 'high' }) {
  const cloudsRef = useRef();
  const hillsRef = useRef();
  const uniforms = useMemo(() => ({
    uTop: { value: new THREE.Color(PALETTE.skyTop) },
    uMid: { value: new THREE.Color(PALETTE.skyMid) },
    uHorizon: { value: new THREE.Color(PALETTE.skyHorizon) },
    uGlow: { value: new THREE.Color(PALETTE.sunGlow) },
    uSunDir: { value: SUN_DIRECTION.clone() },
  }), []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    CLOUDS.forEach((puff, i) => {
      dummy.position.set(...puff.position);
      dummy.scale.set(...puff.scale);
      dummy.updateMatrix();
      cloudsRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (cloudsRef.current) cloudsRef.current.instanceMatrix.needsUpdate = true;

    HILLS.forEach((hill, i) => {
      dummy.position.set(...hill.position);
      dummy.scale.set(...hill.scale);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.updateMatrix();
      hillsRef.current.setMatrixAt(i, dummy.matrix);
      hillsRef.current.setColorAt(i, color.set(hill.color));
    });
    hillsRef.current.instanceMatrix.needsUpdate = true;
    hillsRef.current.instanceColor.needsUpdate = true;
  }, [quality]);

  useFrame((_, delta) => {
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.004;
  });

  return (
    <>
      <color attach="background" args={[PALETTE.skyMid]} />

      {/* Esfera de cielo: siempre en el plano lejano (xyww) y sin escribir profundidad. */}
      <mesh frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          side={THREE.BackSide}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

      <instancedMesh ref={hillsRef} args={[null, null, HILLS.length]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshLambertMaterial flatShading />
      </instancedMesh>

      {quality === 'high' && (
        <instancedMesh ref={cloudsRef} args={[null, null, CLOUDS.length]} frustumCulled={false}>
          <icosahedronGeometry args={[1, 2]} />
          <meshLambertMaterial color="#fbf2e6" emissive="#f3dcc0" emissiveIntensity={0.35} transparent opacity={0.78} depthWrite={false} fog={false} />
        </instancedMesh>
      )}
    </>
  );
}
