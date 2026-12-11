import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.y * 4.0 + uTime * 2.0) * 0.08;
    pos += normal * wave;
    vWave = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vWave;
  void main() {
    float stripes = sin((vUv.y + uTime * 0.15) * 18.0) * 0.5 + 0.5;
    vec3 color = mix(uColor, vec3(1.0), stripes * 0.35 + vWave * 1.5);
    gl_FragColor = vec4(color, 0.92);
  }
`

export default function ShaderOrb({ position = [0, 2.5, 0], color = '#67e8f9' }) {
  const material = useRef()
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(color) },
  }), [color])

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta
  })

  return (
    <mesh position={position}>
      <sphereGeometry args={[0.7, 48, 48]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
      />
    </mesh>
  )
}
