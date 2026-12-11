import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useStore, world } from '../state/store';

const DISTANCE = 9.5;
const HEIGHT = 4.6;
const focus = new THREE.Vector3();
const previous = new THREE.Vector3();
const desired = new THREE.Vector3();
const delta = new THREE.Vector3();

const offsetFromYaw = (yaw, out) =>
  out.set(Math.sin(yaw) * DISTANCE, HEIGHT, Math.cos(yaw) * DISTANCE);

/*
 * Cámara que siempre acompaña a la bola.
 * - orbit: el usuario gira con el ratón y el encuadre se desplaza con la bola.
 * - follow: cámara de persecución fija, sin necesidad de ratón.
 */
export default function CameraRig() {
  const mode = useStore((s) => s.cameraMode);
  const controlsRef = useRef();
  const initialized = useRef(false);

  useEffect(() => { world.snapCamera = true; }, [mode]);

  useFrame((state, dt) => {
    const camera = state.camera;
    const p = world.playerPos;
    const snap = world.snapCamera || !initialized.current;

    previous.copy(focus);
    desired.set(p.x, p.y + 0.5, p.z);
    if (snap) focus.copy(desired);
    else focus.lerp(desired, 1 - Math.exp(-9 * dt));

    if (mode === 'orbit') {
      const controls = controlsRef.current;
      if (!controls) return;
      if (snap) {
        camera.position.copy(focus).add(offsetFromYaw(world.cameraYaw, delta));
        controls.target.copy(focus);
        controls.update();
      } else {
        // Trasladar cámara y objetivo juntos conserva el ángulo elegido por el usuario.
        delta.subVectors(focus, previous);
        camera.position.add(delta);
        controls.target.add(delta);
      }
    } else {
      offsetFromYaw(world.cameraYaw, desired).add(focus);
      if (snap) camera.position.copy(desired);
      else camera.position.lerp(desired, 1 - Math.exp(-4 * dt));
      camera.lookAt(focus);
    }

    if (camera.position.y < 1.2) camera.position.y = 1.2;
    initialized.current = true;
    world.snapCamera = false;
  });

  return mode === 'orbit' ? (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.7}
      minDistance={4}
      maxDistance={20}
      minPolarAngle={0.35}
      maxPolarAngle={1.38}
    />
  ) : null;
}
