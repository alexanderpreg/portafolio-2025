'use client';

import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { Clickable } from './interactive';
import type { Ambience } from './limaTime';
import { seeded } from './seeded';
import { STOP_GAP, type Stop, stops } from './stops';

/** Semáforo entre Experiencia y Proyectos; la línea de pare queda un poco antes. */
export const TRAFFIC_LIGHT_X = 1 * STOP_GAP + 4.5;
export const STOP_LINE_X = TRAFFIC_LIGHT_X - 0.35;

export const STREET = { start: -14, end: (stops.length - 1) * STOP_GAP + 14 };
const LENGTH = STREET.end - STREET.start;
const CENTER = (STREET.start + STREET.end) / 2;
/** Donde empieza el mar, detrás de la playa. */
export const SHORE_Z = -5.2;

/** Pista de la Costa Verde: berma verde adelante, malecón y playa de piedras atrás. */
function Road() {
  const dashes = useMemo(
    () =>
      Array.from({ length: Math.floor(LENGTH / 2) }, (_, index) => STREET.start + index * 2 + 1),
    []
  );
  const rocks = useMemo(() => {
    const random = seeded(11);
    return Array.from({ length: 70 }, () => ({
      x: STREET.start + random() * LENGTH,
      z: -2.9 - random() * 2.2,
      size: 0.06 + random() * 0.14,
      tone: random() < 0.5 ? '#8b8781' : '#a29d95',
    }));
  }, []);

  return (
    <group>
      <mesh position={[CENTER, -0.05, 0]} receiveShadow>
        <boxGeometry args={[LENGTH, 0.1, 3.4]} />
        <meshStandardMaterial color="#2a2e38" roughness={0.95} />
      </mesh>
      {dashes.map((x) => (
        <mesh key={x} position={[x, 0.005, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.9, 0.08]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
      ))}
      {/* Berma verde del lado de la cámara */}
      <mesh position={[CENTER, 0.04, 2.15]} receiveShadow>
        <boxGeometry args={[LENGTH, 0.18, 0.9]} />
        <meshStandardMaterial color="#8a909c" roughness={1} />
      </mesh>
      <mesh position={[CENTER, 0, 6]} receiveShadow>
        <boxGeometry args={[LENGTH, 0.1, 6.8]} />
        <meshStandardMaterial color="#3d6b43" roughness={1} />
      </mesh>
      {/* Malecón con su muro bajo */}
      <mesh position={[CENTER, 0.04, -2.05]} receiveShadow>
        <boxGeometry args={[LENGTH, 0.18, 0.7]} />
        <meshStandardMaterial color="#8a909c" roughness={1} />
      </mesh>
      <mesh position={[CENTER, 0.26, -2.35]} castShadow>
        <boxGeometry args={[LENGTH, 0.3, 0.12]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.9} />
      </mesh>
      {/* Playa de piedras, como las de Lima */}
      <mesh position={[CENTER, -0.12, -3.8]} rotation-x={0.06} receiveShadow>
        <boxGeometry args={[LENGTH, 0.1, 3]} />
        <meshStandardMaterial color="#9a958c" roughness={1} />
      </mesh>
      {rocks.map(({ x, z, size, tone }, index) => (
        <mesh key={index} position={[x, -0.06, z]} scale={[1.3, 0.6, 1]}>
          <sphereGeometry args={[size, 6, 5]} />
          <meshStandardMaterial color={tone} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/** Postes del malecón con el brazo sobre la pista. */
function Lamps({ on }: { on: boolean }) {
  const xs = useMemo(
    () => Array.from({ length: Math.floor(LENGTH / 6) + 1 }, (_, i) => STREET.start + 1 + i * 6),
    []
  );
  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 0, -2.2]}>
          <mesh position-y={1.4} castShadow>
            <cylinderGeometry args={[0.045, 0.065, 2.8, 6]} />
            <meshStandardMaterial color="#9ca3af" />
          </mesh>
          <mesh position={[0, 2.75, 0.4]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.025, 0.025, 0.8, 4]} />
            <meshStandardMaterial color="#9ca3af" />
          </mesh>
          <mesh position={[0, 2.7, 0.8]}>
            <boxGeometry args={[0.26, 0.06, 0.16]} />
            <meshStandardMaterial
              color="#fff4d6"
              emissive="#ffd28a"
              emissiveIntensity={on ? 1.6 : 0}
            />
          </mesh>
          {on && (
            <pointLight position={[0, 2.5, 0.9]} color="#ffd28a" intensity={4} distance={5.5} />
          )}
        </group>
      ))}
    </group>
  );
}

/** Palmeras entre el malecón y la playa. */
function Palms() {
  const palms = useMemo(() => {
    const random = seeded(3);
    return Array.from({ length: Math.floor(LENGTH / 5) }, (_, i) => ({
      x: STREET.start + 2.5 + i * 5 + random() * 1.2,
      height: 2.2 + random() * 0.8,
      lean: (random() - 0.5) * 0.25,
    }));
  }, []);
  return (
    <group>
      {palms.map(({ x, height, lean }) => (
        <group key={x} position={[x, -0.05, -2.75]} rotation-z={lean}>
          <mesh position-y={height / 2} castShadow>
            <cylinderGeometry args={[0.07, 0.11, height, 6]} />
            <meshStandardMaterial color="#8a6a4a" flatShading />
          </mesh>
          {Array.from({ length: 6 }, (_, leaf) => (
            <mesh
              key={leaf}
              position-y={height}
              rotation={[0, (leaf / 6) * Math.PI * 2, 0.9]}
              castShadow
            >
              <coneGeometry args={[0.16, 1.1, 3]} />
              <meshStandardMaterial color="#2f7a46" flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/** Letrero del mirador, dibujado en un canvas. */
function useSignTexture(name: string, active: boolean) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const context = canvas.getContext('2d')!;
    context.fillStyle = active ? '#2563eb' : '#1e3a8a';
    context.beginPath();
    context.roundRect(0, 0, 256, 160, 22);
    context.fill();
    context.textAlign = 'center';
    context.fillStyle = '#bfdbfe';
    context.font = '800 30px sans-serif';
    context.fillText('MIRADOR', 128, 52);
    context.fillStyle = '#ffffff';
    context.font = '800 38px sans-serif';
    context.fillText(name, 128, 112);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [name, active]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

interface SignProps {
  stop: Stop;
  index: number;
  active: boolean;
  onPick: (index: number) => void;
}

function MiradorSign({ stop, index, active, onPick }: SignProps) {
  const texture = useSignTexture(stop.name, active);
  return (
    <Clickable onClick={() => onPick(index)}>
      <group position={[index * STOP_GAP + 2.4, 0, 1.95]} scale={0.85}>
        <mesh position-y={0.75} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.5, 6]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <mesh position-y={1.62}>
          <planeGeometry args={[0.95, 0.6]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </Clickable>
  );
}

interface CoastProps {
  current: number;
  onPick: (index: number) => void;
  ambience: Ambience;
}

/** Tierra firme de la Costa Verde: pista, malecón, playa, postes, palmeras y miradores. */
export function Coast({ current, onPick, ambience }: CoastProps) {
  return (
    <group>
      <Road />
      <Lamps on={ambience.lamps} />
      <Palms />
      {stops.map((stop, index) => (
        <MiradorSign
          key={stop.section}
          stop={stop}
          index={index}
          active={index === current}
          onPick={onPick}
        />
      ))}
    </group>
  );
}
