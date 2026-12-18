'use client';

import { useFrame } from '@react-three/fiber';
import { type RefObject, useRef } from 'react';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import { Box } from './Box';
import { Clickable } from './interactive';
import { type CatMotion, WalkingCat } from './WalkingCat';

const PAINT = '#dc2626';
const TRIM = '#111827';
const WHEEL_RADIUS = 0.22;
const SMOKE = 6;

/** Cómo va el auto en este momento. Lo escribe la escena y el auto lo lee en cada cuadro. */
export interface Ride {
  x: number;
  speed: number;
  /** Inclinación al frenar o acelerar. */
  pitch: number;
  /** Mirador al que va y si ya está detenido ahí. */
  goal: number;
  stopped: boolean;
  /** Segundos de escena: mueven el semáforo al mismo ritmo que el auto. */
  time: number;
}

interface SportsCarProps {
  ride: RefObject<Ride>;
  /** Faros prendidos: al amanecer, al atardecer y de noche. */
  lights: boolean;
  onRev: () => void;
}

/** Lentes de sol y bufanda del gato piloto, en las medidas del gato. */
function PilotGear({ scarf }: { scarf: RefObject<Group | null> }) {
  return (
    <>
      <group position={[0.53, 0.22, 0]}>
        {[-0.075, 0.075].map((z) => (
          <mesh key={z} position={[0, 0, z]} scale={[0.35, 0.8, 1]}>
            <sphereGeometry args={[0.05, 12, 8]} />
            <meshStandardMaterial color="#0b1220" metalness={0.6} roughness={0.15} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.008, 0.008, 0.11, 4]} />
          <meshStandardMaterial color="#0b1220" />
        </mesh>
      </group>
      {/* Bufanda azul: un nudo en el cuello y dos puntas que flamean con el viento */}
      <mesh position={[0.27, 0.08, 0]} rotation={[0, Math.PI / 2, 0.5]}>
        <torusGeometry args={[0.14, 0.04, 8, 20]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      <group ref={scarf} position={[0.2, 0.12, 0.1]}>
        {[0, 1, 2].map((index) => (
          <mesh key={index} position={[-0.12 - index * 0.14, 0, 0]}>
            <boxGeometry args={[0.15, 0.025, 0.09]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
        ))}
      </group>
    </>
  );
}

/** Deportivo rojo descapotable; mira hacia +x. El gato maneja del lado de la cámara. */
export function SportsCar({ ride, lights, onRev }: SportsCarProps) {
  const body = useRef<Group>(null);
  const wheels = useRef<Group>(null);
  const scarf = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  const smoke = useRef<Group>(null);
  const catMotion = useRef<CatMotion>({ speed: 0 });
  const rev = useRef({ until: 0, puff: 0, next: 0 });

  const handleRev = () => {
    rev.current.until = performance.now() / 1000 + 1.1;
    onRev();
  };

  useFrame(({ clock }, rawDelta) => {
    const { speed, pitch } = ride.current;
    const delta = Math.min(rawDelta, 0.1);
    const now = performance.now() / 1000;
    const revving = now < rev.current.until;
    const braking = pitch > 0.03 && Math.abs(speed) > 0.6;

    if (body.current) {
      body.current.rotation.z = -pitch;
      // Al frenar fuerte coletea un poquito, como un derrape
      body.current.rotation.y = braking ? Math.sin(clock.elapsedTime * 9) * pitch * 1.6 : 0;
      body.current.position.y = revving
        ? Math.sin(clock.elapsedTime * 60) * 0.012
        : Math.abs(speed) > 0.1
          ? Math.sin(clock.elapsedTime * 30) * 0.005
          : 0;
    }
    wheels.current?.children.forEach((wheel) => {
      wheel.rotation.z -= (speed * delta) / WHEEL_RADIUS;
    });
    // La bufanda flamea más mientras más rápido va
    scarf.current?.children.forEach((piece, index) => {
      const wind = Math.min(1, Math.abs(speed) / 4);
      piece.position.y = Math.sin(clock.elapsedTime * 14 - index * 1.3) * 0.03 * (0.3 + wind);
      piece.rotation.z = -0.9 + wind * 0.8 + Math.sin(clock.elapsedTime * 10 - index) * 0.15;
    });
    if (flame.current) {
      flame.current.visible = revving;
      flame.current.scale.x = 0.7 + Math.random() * 0.6;
    }

    // Humo de llantas al frenar y del escape al acelerar en vacío
    if ((braking || revving) && now > rev.current.next && smoke.current) {
      rev.current.next = now + 0.08;
      const puff = smoke.current.children[rev.current.puff++ % SMOKE];
      puff.position.set(braking ? -0.8 : -1.35, braking ? 0.1 : 0.3, braking ? 0.55 : 0.3);
      puff.scale.setScalar(0.05);
      puff.userData.life = 1;
    }
    smoke.current?.children.forEach((puff) => {
      const life = (puff.userData.life as number | undefined) ?? 0;
      puff.visible = life > 0;
      if (life <= 0) return;
      puff.userData.life = life - delta * 1.6;
      puff.position.x -= delta * (0.6 + Math.abs(speed) * 0.4);
      puff.position.y += delta * 0.35;
      puff.scale.setScalar(0.05 + (1 - life) * 0.28);
      ((puff as Mesh).material as MeshStandardMaterial).opacity = life * 0.5;
    });
  });

  return (
    <Clickable onClick={handleRev}>
      <group>
        <group ref={body}>
          {/* Carrocería en cuña */}
          <Box size={[2.4, 0.3, 1.1]} radius={0.1} color={PAINT} position-y={0.36} />
          <Box
            size={[0.85, 0.12, 1.04]}
            radius={0.05}
            color={PAINT}
            position={[0.72, 0.52, 0]}
            rotation-z={-0.1}
          />
          <Box size={[0.75, 0.16, 1.04]} radius={0.06} color={PAINT} position={[-0.78, 0.54, 0]} />
          {/* Franjas blancas de carrera sobre el capó */}
          {[-0.1, 0.1].map((z) => (
            <mesh key={z} position={[0.72, 0.586, z]} rotation={[-Math.PI / 2, 0, -0.1]}>
              <planeGeometry args={[0.84, 0.07]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          ))}
          <Box size={[2.3, 0.08, 1.12]} radius={0.03} color={TRIM} position-y={0.22} />
          {/* Cabina abierta: asientos, timón y parabrisas */}
          {[0.24, -0.24].map((z) => (
            <Box
              key={z}
              size={[0.14, 0.42, 0.34]}
              radius={0.05}
              color={TRIM}
              position={[-0.42, 0.66, z]}
            />
          ))}
          <mesh position={[0.06, 0.72, 0.24]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.1, 0.02, 6, 18]} />
            <meshStandardMaterial color={TRIM} />
          </mesh>
          <mesh position={[0.3, 0.72, 0]} rotation-z={0.7}>
            <boxGeometry args={[0.02, 0.34, 1]} />
            <meshStandardMaterial color="#bfdbfe" transparent opacity={0.4} roughness={0.05} />
          </mesh>
          {/* Alerón */}
          {[0.38, -0.38].map((z) => (
            <mesh key={z} position={[-1.08, 0.7, z]}>
              <boxGeometry args={[0.05, 0.18, 0.05]} />
              <meshStandardMaterial color={TRIM} />
            </mesh>
          ))}
          <Box size={[0.3, 0.05, 1.1]} radius={0.02} color={PAINT} position={[-1.1, 0.8, 0]} />
          {/* Faros y luces traseras */}
          {[0.38, -0.38].map((z) => (
            <group key={z}>
              <mesh position={[1.2, 0.42, z]}>
                <boxGeometry args={[0.03, 0.08, 0.22]} />
                <meshStandardMaterial
                  color="#fff7d6"
                  emissive="#ffe8a3"
                  emissiveIntensity={lights ? 2 : 0.3}
                />
              </mesh>
              <mesh position={[-1.2, 0.42, z]}>
                <boxGeometry args={[0.03, 0.07, 0.26]} />
                <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={1.2} />
              </mesh>
            </group>
          ))}
          {lights && (
            <spotLight
              position={[1.3, 0.45, 0]}
              target-position={[6, 0, 0]}
              angle={0.5}
              penumbra={0.6}
              intensity={12}
              distance={8}
              color="#fff1c9"
            />
          )}
          {/* Llamarada del escape al acelerar */}
          <mesh ref={flame} position={[-1.32, 0.3, 0.3]} rotation-z={Math.PI / 2} visible={false}>
            <coneGeometry args={[0.06, 0.22, 8]} />
            <meshStandardMaterial
              color="#60a5fa"
              emissive="#93c5fd"
              emissiveIntensity={3}
              toneMapped={false}
            />
          </mesh>
          {/* El gato piloto */}
          <group position={[-0.22, 0.64, 0.24]} scale={0.74}>
            <WalkingCat motion={catMotion} />
            <PilotGear scarf={scarf} />
          </group>
        </group>
        <group ref={wheels}>
          {[0.8, -0.8].flatMap((x) =>
            [0.55, -0.55].map((z) => (
              <group key={`${x}${z}`} position={[x, WHEEL_RADIUS, z]}>
                <mesh rotation-x={Math.PI / 2} castShadow>
                  <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.18, 18]} />
                  <meshStandardMaterial color="#0f1115" />
                </mesh>
                <mesh position-z={z > 0 ? 0.092 : -0.092} rotation-x={Math.PI / 2}>
                  <cylinderGeometry args={[0.12, 0.12, 0.01, 5]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
                </mesh>
              </group>
            ))
          )}
        </group>
        <group ref={smoke}>
          {Array.from({ length: SMOKE }, (_, index) => (
            <mesh key={index} visible={false}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color="#e5e7eb" transparent opacity={0.5} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
    </Clickable>
  );
}
