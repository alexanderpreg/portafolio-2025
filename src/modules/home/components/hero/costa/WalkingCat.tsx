import { type ThreeElements, useFrame } from '@react-three/fiber';
import { type Ref, type RefObject, useRef } from 'react';
import type { Group } from 'three';

const FUR = '#f0a04b';
const SHADE = '#c97a2b';
const CREAM = '#fff1dc';

/** Cuánto camina el gato ahora: 0 quieto, 1 a paso normal. Lo escribe la escena. */
export interface CatMotion {
  speed: number;
}

type WalkingCatProps = ThreeElements['group'] & { motion: RefObject<CatMotion> };

/** Pata con el pivote arriba, para que se balancee al caminar. */
function Leg({ position, ref }: { position: [number, number, number]; ref: Ref<Group> }) {
  return (
    <group position={position} ref={ref}>
      <mesh position-y={-0.11} castShadow>
        <capsuleGeometry args={[0.055, 0.12, 4, 10]} />
        <meshStandardMaterial color={FUR} roughness={0.9} />
      </mesh>
      <mesh position={[0.02, -0.2, 0]} scale={[1.3, 0.6, 1]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color={CREAM} roughness={0.9} />
      </mesh>
    </group>
  );
}

const LEGS: [number, number, number][] = [
  [0.2, -0.08, 0.13],
  [0.2, -0.08, -0.13],
  [-0.2, -0.08, 0.13],
  [-0.2, -0.08, -0.13],
];

/** El gato gordito del footer, despierto y de cuerpo entero. Mira hacia +x. */
export function WalkingCat({ motion, ...props }: WalkingCatProps) {
  const body = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const legs = [useRef<Group>(null), useRef<Group>(null), useRef<Group>(null), useRef<Group>(null)];
  const step = useRef(0);

  useFrame(({ clock }, delta) => {
    const speed = motion.current.speed;
    step.current += Math.min(delta, 0.05) * 9 * speed;
    const swing = Math.sin(step.current) * 0.55 * Math.min(speed, 1);
    // Patas en diagonal: delantera izquierda con trasera derecha
    legs.forEach((leg, index) => {
      if (leg.current) leg.current.rotation.z = index === 0 || index === 3 ? swing : -swing;
    });
    if (body.current) {
      body.current.position.y = Math.abs(Math.sin(step.current)) * 0.025 * speed;
      body.current.scale.y = 1 + Math.sin(clock.elapsedTime * 1.8) * 0.02 * (1 - speed);
    }
    if (tail.current)
      tail.current.rotation.x = Math.sin(clock.elapsedTime * (1.6 + speed * 2)) * 0.35;
  });

  return (
    <group {...props}>
      <group ref={body}>
        {/* Cuerpo y rayas */}
        <mesh scale={[1.45, 1, 1.05]} castShadow>
          <sphereGeometry args={[0.24, 20, 16]} />
          <meshStandardMaterial color={FUR} roughness={0.9} />
        </mesh>
        <mesh position={[0.04, -0.06, 0]} scale={[1.2, 0.75, 0.9]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color={CREAM} roughness={0.9} />
        </mesh>
        {[-0.12, 0, 0.12].map((x) => (
          <mesh key={x} position={[x - 0.02, 0, 0]} scale={[1, 1, 1.04]}>
            <torusGeometry args={[0.235 - Math.abs(x) * 0.25, 0.016, 6, 18, Math.PI]} />
            <meshStandardMaterial color={SHADE} />
          </mesh>
        ))}

        {/* Collar azul, como el del footer */}
        <mesh position={[0.27, 0.08, 0]} rotation={[0, Math.PI / 2, 0.5]}>
          <torusGeometry args={[0.135, 0.022, 8, 20]} />
          <meshStandardMaterial color="#3b82f6" />
        </mesh>

        {/* Cabeza */}
        <group position={[0.37, 0.17, 0]}>
          <mesh scale={[0.95, 0.92, 1.08]} castShadow>
            <sphereGeometry args={[0.19, 20, 16]} />
            <meshStandardMaterial color={FUR} roughness={0.9} />
          </mesh>
          {[-0.1, 0.1].map((z) => (
            <mesh key={z} position={[-0.02, 0.17, z]} rotation-x={z * 2.6} castShadow>
              <coneGeometry args={[0.065, 0.13, 4]} />
              <meshStandardMaterial color={FUR} flatShading />
            </mesh>
          ))}
          <mesh position={[0.14, -0.05, 0]} scale={[0.7, 0.8, 1.3]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial color={CREAM} />
          </mesh>
          <mesh position={[0.19, -0.02, 0]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshStandardMaterial color="#e0736b" />
          </mesh>
          {[-0.075, 0.075].map((z) => (
            <mesh key={z} position={[0.16, 0.04, z]} scale={[0.6, 1.2, 1]}>
              <sphereGeometry args={[0.026, 10, 8]} />
              <meshStandardMaterial color="#241a18" />
            </mesh>
          ))}
        </group>
      </group>

      {LEGS.map((position, index) => (
        <Leg key={index} position={position} ref={legs[index]} />
      ))}

      {/* Cola en curva, levantada */}
      <group position={[-0.32, 0.05, 0]} ref={tail}>
        <mesh position={[-0.08, 0.16, 0]} rotation-z={Math.PI / 2} castShadow>
          <torusGeometry args={[0.16, 0.04, 8, 16, Math.PI * 0.9]} />
          <meshStandardMaterial color={SHADE} />
        </mesh>
      </group>
    </group>
  );
}
