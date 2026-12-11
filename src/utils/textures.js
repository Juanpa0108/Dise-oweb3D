import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

const TEXTURE_PATHS = [
  '/textures/wall-stripes.svg',
  '/textures/metal-grid.svg',
  '/textures/grass.svg',
  '/textures/stone.svg',
  '/textures/ball-panel.svg',
  '/textures/portal-swirl.svg',
];

TEXTURE_PATHS.forEach((path) => useTexture.preload(path));

const configuredCache = new Map();

export function configureTexture(texture, repeatX = 1, repeatY = 1, wrap = true) {
  const key = `${texture.uuid}:${repeatX}:${repeatY}:${wrap}`;
  const cached = configuredCache.get(key);
  if (cached) return cached;

  const configured = texture.clone();
  if (wrap) {
    configured.wrapS = THREE.RepeatWrapping;
    configured.wrapT = THREE.RepeatWrapping;
  }
  configured.repeat.set(repeatX, repeatY);
  configured.colorSpace = THREE.SRGBColorSpace;
  configured.anisotropy = 4;
  configured.needsUpdate = true;
  configuredCache.set(key, configured);
  return configured;
}
