'use client';

import { useFrame } from '@react-three/fiber';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, type Group, MathUtils, SRGBColorSpace, type Sprite } from 'three';
import type { Ride } from './SportsCar';

const FUR = '#c08a54';
const DARK = '#8a5a32';
const PATROL = { from: -6, to: 6, speed: 0.7 };
/** Pasea por la playa de piedras. */
const Z = -3.4;

function useBarkTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#ffffff';
    context.beginPath();
    context.roundRect(4, 4, 248, 88, 40);
    context.fill();
    context.fillStyle = '#111827';
    context.font = '900 48px sans-serif';
    context.textAlign = 'center';
    context.fillText('¡Guau!', 128, 66);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Perro callejero que pasea por la playa y le ladra al auto cuando pasa cerca. */
export function Dog({ ride }: { ride: RefObject<Ride> }) {
  const dog = useRef<Group>(null);
  const legs = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const bark = useRef<Sprite>(null);
  const walk = useRef({ x: 2, direction: 1, barkUntil: 0, step: 0 });
  const texture = useBarkTexture();

  useFrame(({ clock }, rawDelta) => {
    const state = walk.current;
    const now = clock.elapsedTime;
    const delta = Math.min(rawDelta, 0.1);
    const { x: carX, speed } = ride.current;
    const near = Math.abs(carX - state.x) < 2.2 && Math.abs(speed) > 1;
    if (near) state.barkUntil = now + 1.2;
    const barking = now < state.barkUntil;

    // Ladrando se queda quieto mirando a la pista; si no, pasea de un lado a otro
    if (!barking) {
      state.x += state.direction * PATROL.speed * delta;
      if (state.x > PATROL.to || state.x < PATROL.from) state.direction *= -1;
      state.step += delta * 9;
    }
    if (dog.current) {
      dog.current.position.x = state.x;
      const heading = barking ? -Math.PI / 2 : state.direction > 0 ? 0 : Math.PI;
      dog.current.rotation.y = MathUtils.lerp(
        dog.current.rotation.y,
        heading,
        Math.min(1, delta * 8)
      );
      dog.current.position.y = -0.04 + (barking ? Math.abs(Math.sin(now * 14)) * 0.04 : 0);
    }
    legs.current?.children.forEach((leg, index) => {
      leg.rotation.z = barking ? 0 : Math.sin(state.step + (index % 2 ? Math.PI : 0)) * 0.5;
    });
    if (tail.current) tail.current.rotation.x = Math.sin(now * (barking ? 18 : 6)) * 0.5;
    if (bark.current) {
      bark.current.visible = barking;
      bark.current.scale.setScalar(barking ? 0.55 + Math.abs(Math.sin(now * 14)) * 0.05 : 0);
    }
  });

  return (
    <group ref={dog} position={[2, 0, Z]}>
      <mesh position-y={0.3} scale={[1.5, 0.85, 0.8]} castShadow>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshStandardMaterial color={FUR} roughness={0.9} />
      </mesh>
      <group position={[0.26, 0.42, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshStandardMaterial color={FUR} roughness={0.9} />
        </mesh>
        <mesh position={[0.1, -0.03, 0]} scale={[1.3, 0.75, 0.8]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0.17, -0.02, 0]}>
          <sphereGeometry args={[0.018, 6, 6]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        {[-0.07, 0.07].map((z) => (
          <mesh
            key={z}
            position={[-0.02, 0.03, z * 1.3]}
            rotation-x={z > 0 ? 0.5 : -0.5}
            scale={[0.5, 1, 0.3]}
          >
            <sphereGeometry args={[0.08, 8, 6]} />
            <meshStandardMaterial color={DARK} />
          </mesh>
        ))}
      </group>
      <group ref={legs}>
        {[0.14, -0.14].flatMap((x) =>
          [-0.07, 0.07].map((z) => (
            <group key={`${x}${z}`} position={[x, 0.2, z]}>
              <mesh position-y={-0.1}>
                <capsuleGeometry args={[0.03, 0.14, 4, 6]} />
                <meshStandardMaterial color={FUR} />
              </mesh>
            </group>
          ))
        )}
      </group>
      <group ref={tail} position={[-0.24, 0.36, 0]}>
        <mesh position={[-0.05, 0.06, 0]} rotation-z={0.8}>
          <capsuleGeometry args={[0.022, 0.14, 4, 6]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
      </group>
      <sprite ref={bark} position={[0.2, 0.9, 0.2]} visible={false}>
        <spriteMaterial map={texture} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}
