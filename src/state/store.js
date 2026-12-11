import { useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { audio } from '../audio/engine';

/*
 * Estado global mínimo, sin dependencias.
 * - `useStore(selector)` re-renderiza solo cuando cambia el valor seleccionado.
 * - `world` guarda datos mutables por frame (posición del jugador, teletransporte)
 *   que no deben provocar renders de React.
 */

let state = {
  ready: false,
  started: false,
  activePillarId: null,
  nearPillarId: null,
  cameraMode: 'orbit',
  quality: 'high',
  muted: false,
  paused: false,
  helpOpen: false,
  textOpen: false,
  hasMoved: false,
};

const listeners = new Set();

export const getState = () => state;

export function setState(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  let changed = false;
  for (const key in next) {
    if (state[key] !== next[key]) { changed = true; break; }
  }
  if (!changed) return;
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export const world = {
  playerPos: new THREE.Vector3(0, 1, 7),
  /** Destino pendiente: lo aplica el jugador dentro de su propio frame. */
  teleport: null,
  /** El rig de cámara lo consume para saltar sin interpolar. */
  snapCamera: true,
  /** Orientación horizontal de la cámara tras un teletransporte (radianes). */
  cameraYaw: 0,
  /** Momento (ms) desde el que el portal de la isla activa puede dispararse. */
  portalReadyAt: 0,
};

// Acceso de depuración solo en desarrollo (no se incluye en el build).
if (import.meta.env.DEV) window.__portfolio = { getState, setState, world, audio };
