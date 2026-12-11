import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { BallCollider, RigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { getState, setState, world } from '../state/store';
import { pillarById, PLAZA_SPAWN } from '../data/pillars';
import { audio } from '../audio/engine';
import { movement } from '../lib/inputState';

const BALL_RADIUS = 0.5;
const WALK_SPEED = 6.5;
const RUN_SPEED = 10;
const GROUND_ACCEL = 26;
const AIR_ACCEL = 9;
const BRAKE = 2.4;
const JUMP_SPEED = 6.8;
const COYOTE_TIME = 0.12;

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const move = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function createBallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#efe5d6';
  ctx.fillRect(0, 0, 512, 256);
  // Bandas finas: dejan ver claramente que la bola rueda.
  ctx.fillStyle = '#b8765c';
  ctx.fillRect(0, 118, 512, 20);
  ctx.fillStyle = '#3a2f26';
  ctx.fillRect(0, 112, 512, 3);
  ctx.fillRect(0, 141, 512, 3);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = '#3a2f26';
    ctx.fillRect(i * 128 + 62, 0, 4, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function safeSpawn() {
  const id = getState().activePillarId;
  return id ? pillarById[id].islandSpawn : PLAZA_SPAWN;
}

export default function Player() {
  const bodyRef = useRef();
  const meshRef = useRef();
  const airTimeRef = useRef(0);
  const jumpHeldRef = useRef(false);
  const { rapier, world: physicsWorld } = useRapier();
  const [, getKeys] = useKeyboardControls();
  const texture = useMemo(() => createBallTexture(), []);
  const rayRef = useRef(null);

  // La física (WASM) ya cargó: la pantalla de inicio puede habilitar el botón.
  useEffect(() => { setState({ ready: true }); }, []);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    const dt = Math.min(delta, 1 / 30);

    // 1) Teletransporte pendiente (portal / pilar): se aplica aquí, dentro del
    //    bucle de física, con velocidades a cero. Nunca se pierde el cuerpo.
    if (world.teleport) {
      const t = world.teleport;
      body.setTranslation({ x: t.x, y: t.y, z: t.z }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      world.playerPos.set(t.x, t.y, t.z);
      world.cameraYaw = t.yaw ?? 0;
      world.snapCamera = true;
      world.teleport = null;
      return;
    }

    const pos = body.translation();

    // 2) Red de seguridad: si algo sale mal (caída, NaN), vuelve a un punto seguro.
    if (pos.y < -25 || Number.isNaN(pos.x) || Number.isNaN(pos.y)) {
      world.teleport = { ...safeSpawn(), yaw: world.cameraYaw ?? 0 };
      return;
    }

    if (getState().paused) return;

    // 3) Suelo: rayo hacia abajo que ignora la propia bola.
    rayRef.current ??= new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });
    const ray = rayRef.current;
    ray.origin.x = pos.x;
    ray.origin.y = pos.y;
    ray.origin.z = pos.z;
    const hit = physicsWorld.castRay(ray, BALL_RADIUS + 0.14, true, undefined, undefined, undefined, body);
    const grounded = hit !== null;
    airTimeRef.current = grounded ? 0 : airTimeRef.current + dt;

    // 4) Movimiento relativo a la cámara, aplicado como impulsos (física real).
    // Teclado + controles táctiles.
    const k = getKeys();
    const keys = {
      forward: k.forward || movement.forward,
      backward: k.backward || movement.backward,
      left: k.left || movement.left,
      right: k.right || movement.right,
      jump: k.jump || movement.jump,
      run: k.run,
    };
    const inputZ = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
    const inputX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const vel = body.linvel();
    const mass = body.mass();

    if (inputX !== 0 || inputZ !== 0) {
      state.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, UP).normalize();
      move.copy(forward).multiplyScalar(inputZ).addScaledVector(right, inputX).normalize();

      const maxSpeed = keys.run ? RUN_SPEED : WALK_SPEED;
      const along = vel.x * move.x + vel.z * move.z;
      if (along < maxSpeed) {
        const accel = (grounded ? GROUND_ACCEL : AIR_ACCEL) * mass * dt;
        body.applyImpulse({ x: move.x * accel, y: 0, z: move.z * accel }, true);
      }
      if (!getState().hasMoved) setState({ hasMoved: true });
    } else if (grounded) {
      // Frenado suave para que la bola no patine eternamente.
      const brake = Math.min(1, BRAKE * dt) * mass;
      body.applyImpulse({ x: -vel.x * brake, y: 0, z: -vel.z * brake }, true);
    }

    // 5) Salto con "coyote time" y sin repetición al mantener la tecla.
    if (keys.jump && !jumpHeldRef.current && airTimeRef.current < COYOTE_TIME) {
      const dv = JUMP_SPEED - Math.max(0, vel.y);
      body.applyImpulse({ x: 0, y: dv * mass, z: 0 }, true);
      airTimeRef.current = COYOTE_TIME;
      audio.jump();
    }
    jumpHeldRef.current = keys.jump;

    // 6) Posición visual (interpolada por Rapier) para cámara, portal y proximidad.
    const group = meshRef.current?.parent;
    if (group) world.playerPos.copy(group.position);
  });

  return (
    <RigidBody
      ref={bodyRef}
      name="player"
      colliders={false}
      position={[PLAZA_SPAWN.x, PLAZA_SPAWN.y, PLAZA_SPAWN.z]}
      linearDamping={0.15}
      angularDamping={0.9}
      canSleep={false}
      ccd
    >
      <BallCollider args={[BALL_RADIUS]} friction={1.1} restitution={0.25} density={1.2} />
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[BALL_RADIUS, 40, 28]} />
        <meshStandardMaterial map={texture} roughness={0.42} metalness={0.05} />
      </mesh>
    </RigidBody>
  );
}
