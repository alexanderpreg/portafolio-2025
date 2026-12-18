'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, type Group, type Mesh, PlaneGeometry } from 'three';
import { SHORE_Z, STREET } from './Coast';
import type { Ambience } from './limaTime';
import { seeded } from './seeded';

const WIDTH = 220;
const DEPTH = 110;
const CENTER_X = (STREET.start + STREET.end) / 2;
const SUN_OFFSET = 6;
const SUN_Z = -95;
const REFLECTION = 85;

/** Mar de Lima en polígonos: las olas mueven los vértices y el sombreado plano hace las facetas. */
function Water({ color }: { color: string }) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const result = new PlaneGeometry(WIDTH, DEPTH, 110, 44);
    result.rotateX(-Math.PI / 2);
    result.translate(CENTER_X, -0.18, SHORE_Z - DEPTH / 2);
    return result;
  }, []);
  const base = useMemo(
    () => Float32Array.from(geometry.getAttribute('position').array as Float32Array),
    [geometry]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const position = mesh.current?.geometry.getAttribute('position');
    if (!position) return;
    const time = clock.elapsedTime;
    const array = position.array as Float32Array;
    for (let i = 0; i < array.length; i += 3) {
      const x = base[i];
      const z = base[i + 2];
      // Olas más altas cerca de la orilla, mar en calma a lo lejos
      const near = Math.max(0, 1 + (z - SHORE_Z) / 40);
      array[i + 1] =
        base[i + 1] +
        (Math.sin(x * 0.45 + time * 1.1) * 0.08 + Math.sin(z * 0.6 - time * 1.6) * 0.1) * near;
    }
    position.needsUpdate = true;
  });

  return (
    <mesh ref={mesh} geometry={geometry} receiveShadow>
      <meshStandardMaterial color={color} flatShading roughness={0.35} metalness={0.15} />
    </mesh>
  );
}

/** Espuma que llega y se va en la orilla de piedras. */
function Foam() {
  const lines = useRef<Group>(null);
  useFrame(({ clock }) => {
    lines.current?.children.forEach((line, index) => {
      const phase = (clock.elapsedTime * 0.35 + index * 0.5) % 1;
      line.position.z = SHORE_Z - 1.6 + phase * 1.7;
      const material = (line as Mesh).material as { opacity: number };
      material.opacity = Math.sin(phase * Math.PI) * 0.75;
    });
  });
  return (
    <group ref={lines}>
      {[0, 1].map((index) => (
        <mesh key={index} position={[CENTER_X, -0.05, SHORE_Z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[WIDTH, 0.22]} />
          <meshBasicMaterial color="#f8fafc" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Sol o luna sobre el mar, con su reflejo; viaja con la cámara para quedarse en el horizonte. */
function Disc({ color, height }: { color: string; height: number }) {
  const group = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (group.current) group.current.position.x = camera.position.x + SUN_OFFSET;
  });
  return (
    <group ref={group}>
      <mesh position={[0, height, SUN_Z]}>
        <circleGeometry args={[3.2, 40]} />
        <meshBasicMaterial color={color} fog={false} toneMapped={false} />
      </mesh>
      {/* Reflejo: una franja que va del sol hacia quien mira, como en el mar de verdad */}
      <group position={[0, -0.1, SUN_Z]} rotation-y={Math.atan2(-SUN_OFFSET, -SUN_Z)}>
        <mesh position-z={REFLECTION / 2} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[2.6, REFLECTION]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.2}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/** La isla San Lorenzo y el Morro Solar con su cruz, recortados en el horizonte. */
function Horizon({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[-30, -0.4, -78]} scale={[22, 2.2, 4]}>
        <sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <group position={[62, -0.2, -70]}>
        <mesh scale={[16, 5.5, 5]}>
          <sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[-2, 6.3, 0]}>
          <boxGeometry args={[0.18, 1.6, 0.18]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[-2, 6.6, 0]}>
          <boxGeometry args={[0.9, 0.16, 0.16]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    </group>
  );
}

/** Surfistas esperando la ola: suben y bajan con el mar. */
function Surfers() {
  const group = useRef<Group>(null);
  const surfers = useMemo(() => {
    const random = seeded(21);
    return Array.from({ length: 5 }, (_, i) => ({
      x: STREET.start + 6 + i * 9 + random() * 4,
      z: SHORE_Z - 4 - random() * 6,
      board: ['#facc15', '#f8fafc', '#38bdf8', '#f472b6'][i % 4],
    }));
  }, []);
  useFrame(({ clock }) => {
    group.current?.children.forEach((surfer, index) => {
      surfer.position.y = -0.05 + Math.sin(clock.elapsedTime * 1.4 + index * 2) * 0.08;
      surfer.rotation.z = Math.sin(clock.elapsedTime * 1.4 + index) * 0.08;
    });
  });
  return (
    <group ref={group}>
      {surfers.map(({ x, z, board }) => (
        <group key={x} position={[x, 0, z]}>
          <mesh scale={[1, 0.12, 0.3]}>
            <sphereGeometry args={[0.45, 12, 6]} />
            <meshStandardMaterial color={board} />
          </mesh>
          <mesh position-y={0.22}>
            <capsuleGeometry args={[0.07, 0.18, 4, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position-y={0.42}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshStandardMaterial color="#a8714b" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Parapentes de Miraflores: alas de colores que planean despacio sobre el mar. */
function Paragliders() {
  const group = useRef<Group>(null);
  const wings = useMemo(() => {
    const random = seeded(31);
    return Array.from({ length: 4 }, (_, i) => ({
      x: STREET.start + random() * (STREET.end - STREET.start),
      y: 4 + random() * 2.5,
      z: -9 - random() * 8,
      speed: 0.35 + random() * 0.3,
      color: ['#ef4444', '#facc15', '#22c55e', '#a855f7'][i],
    }));
  }, []);
  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    group.current?.children.forEach((wing, index) => {
      const data = wings[index];
      wing.position.x += data.speed * delta;
      if (wing.position.x > STREET.end + 6) wing.position.x = STREET.start - 6;
      wing.position.y = data.y + Math.sin(clock.elapsedTime * 0.5 + index * 2) * 0.35;
      wing.rotation.x = Math.sin(clock.elapsedTime * 0.7 + index) * 0.08;
    });
  });
  return (
    <group ref={group}>
      {wings.map(({ x, y, z, color }) => (
        <group key={x} position={[x, y, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.45, 1, 1]}>
            <torusGeometry args={[1.3, 0.2, 4, 18, Math.PI]} />
            <meshStandardMaterial color={color} side={2} />
          </mesh>
          <mesh position-y={-1.2}>
            <capsuleGeometry args={[0.07, 0.16, 4, 6]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Luces de la costa a lo lejos, de La Punta a Chorrillos, solo de noche. */
function CoastLights() {
  const geometry = useMemo(() => {
    const random = seeded(41);
    const positions = new Float32Array(140 * 3);
    for (let i = 0; i < 140; i++) {
      const x = -60 + i * 1.1 + random() * 0.6;
      positions.set([x, 0.15 + random() * 0.5, -66 - random() * 4], i * 3);
    }
    const result = new BufferGeometry();
    result.setAttribute('position', new BufferAttribute(positions, 3));
    return result;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#ffd28a" size={0.35} fog={false} />
    </points>
  );
}

/** Todo lo que está del lado del mar. */
export function Sea({ ambience }: { ambience: Ambience }) {
  return (
    <group>
      <Water color={ambience.sea} />
      <Foam />
      {ambience.disc && <Disc {...ambience.disc} />}
      <Horizon color={ambience.stars ? '#0a0f1c' : '#566173'} />
      {ambience.daylife && <Surfers />}
      {ambience.daylife && ambience.phase !== 'amanecer' && <Paragliders />}
      {ambience.stars && <CoastLights />}
    </group>
  );
}
