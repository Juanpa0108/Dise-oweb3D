import { getState, setState, world } from './store';
import { pillarById, PLAZA_SPAWN } from '../data/pillars';
import { audio } from '../audio/engine';

const TRAVEL_COOLDOWN_MS = 900;
let lastTravel = 0;

function canTravel() {
  const now = performance.now();
  if (now - lastTravel < TRAVEL_COOLDOWN_MS) return false;
  lastTravel = now;
  return true;
}

export function enterIsland(id) {
  const pillar = pillarById[id];
  if (!pillar || getState().activePillarId || !canTravel()) return;
  // El jugador aplica el teletransporte en su próximo frame. Las islas ya
  // existen en el mundo físico, así que nunca se crean ni destruyen colliders.
  world.teleport = { ...pillar.islandSpawn, yaw: pillar.islandRotation };
  world.portalReadyAt = performance.now() + 1200;
  setState({ activePillarId: id, nearPillarId: null });
  audio.travel(true);
}

export function exitIsland() {
  const id = getState().activePillarId;
  if (!id || !canTravel()) return;
  const pillar = pillarById[id];
  world.teleport = pillar ? { ...pillar.plazaReturn, yaw: pillar.plazaYaw } : { ...PLAZA_SPAWN, yaw: 0 };
  setState({ activePillarId: null });
  audio.travel(false);
}

export function toggleMuted() {
  const muted = !getState().muted;
  setState({ muted });
  audio.setMuted(muted);
  if (!muted) audio.start();
}
