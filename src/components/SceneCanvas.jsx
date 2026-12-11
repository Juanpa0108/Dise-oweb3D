import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Experience from './Experience';
import { useStore } from '../state/store';

/**
 * Se carga de forma diferida desde `App`: el motor 3D (Three.js + física)
 * pesa varios MB, así que la portada y la versión en texto se pintan antes.
 */
export default function SceneCanvas({ isSmallScreen, onContextLost }) {
  const quality = useStore((s) => s.quality);
  const high = quality === 'high';

  return (
    <Canvas
      shadows={high ? 'percentage' : false}
      dpr={high ? [1, isSmallScreen ? 1.25 : 1.75] : [0.75, 1]}
      gl={{ antialias: high, powerPreference: 'high-performance', stencil: false }}
      camera={{ position: [0, 6, 16], fov: isSmallScreen ? 50 : 42, near: 0.1, far: 320 }}
      onCreated={({ gl }) => {
        // El contenido real para tecnologías de asistencia vive en ProjectList.
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.domElement.setAttribute('tabindex', '-1');
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onContextLost?.();
          },
          { once: true }
        );
      }}
    >
      <Suspense fallback={null}>
        <Experience />
      </Suspense>
    </Canvas>
  );
}
