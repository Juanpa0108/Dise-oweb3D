import { lazy, Suspense, useState } from 'react';
import { KeyboardControls } from '@react-three/drei';
import Overlay from './ui/Overlay';
import ProjectList from './components/ProjectList';
import TouchControls from './components/TouchControls';
import { setState, useStore } from './state/store';
import { useIsCoarsePointer, useIsSmallScreen } from './hooks/useMediaQuery';

// La escena (Three.js + WASM de física) se carga aparte: la portada aparece al instante.
const SceneCanvas = lazy(() => import('./components/SceneCanvas'));

const CONTROLS = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
];

const supportsWebGL = () => {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
};

export default function App() {
  const [hasWebGL, setHasWebGL] = useState(supportsWebGL);
  const textOpen = useStore((s) => s.textOpen);
  const started = useStore((s) => s.started);
  const isCoarsePointer = useIsCoarsePointer();
  const isSmallScreen = useIsSmallScreen();
  const listOpen = textOpen || !hasWebGL;

  return (
    <KeyboardControls map={CONTROLS}>
      <div className="app-shell">
        <a className="skip-link" href="#proyectos-texto" onClick={() => setState({ textOpen: true })}>
          Saltar al contenido en texto
        </a>

        <main id="contenido" className="scene" aria-label="Portafolio">
          {hasWebGL ? (
            <Suspense fallback={<p className="scene-loading" role="status">Cargando escena 3D…</p>}>
              <SceneCanvas isSmallScreen={isSmallScreen} onContextLost={() => setHasWebGL(false)} />
            </Suspense>
          ) : (
            <p className="scene-fallback" role="status">
              Tu navegador no puede mostrar la escena 3D. Aquí tienes el portafolio en formato de texto.
            </p>
          )}

          <ProjectList
            id="proyectos-texto"
            isOpen={listOpen}
            onClose={hasWebGL ? () => setState({ textOpen: false }) : undefined}
          />
        </main>

        {hasWebGL && <Overlay />}
        {hasWebGL && started && isCoarsePointer && !textOpen && <TouchControls />}
      </div>
    </KeyboardControls>
  );
}
