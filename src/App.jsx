import { lazy, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls } from '@react-three/drei';
import Overlay from './ui/Overlay';
import { useStore } from './state/store';

// La escena (y el WASM de física) se carga aparte: la portada aparece al instante.
const Experience = lazy(() => import('./components/Experience'));

const CONTROLS = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
];

export default function App() {
  const quality = useStore((s) => s.quality);
  const high = quality === 'high';

  return (
    <KeyboardControls map={CONTROLS}>
      <div className="app-shell">
        <main className="scene" aria-label="Escena 3D del portafolio">
          <Canvas
            shadows={high ? 'percentage' : false}
            dpr={high ? [1, 1.75] : [0.75, 1]}
            gl={{ antialias: high, powerPreference: 'high-performance', stencil: false }}
            camera={{ position: [0, 6, 16], fov: 42, near: 0.1, far: 320 }}
          >
            <Suspense fallback={null}>
              <Experience />
            </Suspense>
          </Canvas>
        </main>
        <Overlay />
      </div>
    </KeyboardControls>
  );
}
