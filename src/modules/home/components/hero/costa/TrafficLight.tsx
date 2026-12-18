'use client';

import { useFrame } from '@react-three/fiber';
import { type RefObject, useRef } from 'react';
import type { MeshStandardMaterial } from 'three';
import type { Ride } from './SportsCar';

export type Signal = 'verde' | 'ambar' | 'rojo';

/** Duración de cada luz, en segundos. */
const CYCLE: [Signal, number][] = [
  ['verde', 6],
  ['ambar', 1.6],
  ['rojo', 4.5],
];
const TOTAL = CYCLE.reduce((sum, [, seconds]) => sum + seconds, 0);

/** Qué luz está prendida según el tiempo de la escena: el auto y el semáforo usan el mismo. */
export function signalAt(time: number): Signal {
  let left = time % TOTAL;
  for (const [signal, seconds] of CYCLE) {
    if (left < seconds) return signal;
    left -= seconds;
  }
  return 'verde';
}

const LAMPS: [Signal, string, number][] = [
  ['rojo', '#ef4444', 0.36],
  ['ambar', '#f59e0b', 0.2],
  ['verde', '#22c55e', 0.04],
];

/** Semáforo en la vereda de adelante, mirando a la pista. */
export function TrafficLight({ x, ride }: { x: number; ride: RefObject<Ride> }) {
  const lamps = useRef<(MeshStandardMaterial | null)[]>([]);

  useFrame(() => {
    const signal = signalAt(ride.current.time);
    LAMPS.forEach(([name], index) => {
      const material = lamps.current[index];
      if (material) material.emissiveIntensity = name === signal ? 2.4 : 0.05;
    });
  });

  return (
    <group position={[x, 0, 1.75]}>
      <mesh position-y={0.95} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 1.9, 6]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <group position-y={2.05}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.6, 0.2]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        {LAMPS.map(([name, color, y], index) => (
          <mesh key={name} position={[0, y - 0.2, 0.105]}>
            <circleGeometry args={[0.07, 16]} />
            <meshStandardMaterial
              ref={(material) => {
                lamps.current[index] = material;
              }}
              color={color}
              emissive={color}
              emissiveIntensity={0.05}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
      {/* Línea de pare pintada en la pista */}
      <mesh position={[-0.35, 0.006, -1.75]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.12, 1.5]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
    </group>
  );
}
