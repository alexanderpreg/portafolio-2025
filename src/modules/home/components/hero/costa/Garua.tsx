'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, type Points } from 'three';
import { STREET } from './Coast';
import { seeded } from './seeded';

const DROPS = 500;
const TOP = 6;

/** Garúa limeña: gotitas finas que caen inclinadas por toda la calle. */
export function Garua() {
  const points = useRef<Points>(null);
  const geometry = useMemo(() => {
    const random = seeded(5);
    const positions = new Float32Array(DROPS * 3);
    for (let i = 0; i < DROPS; i++) {
      positions.set(
        [STREET.start + random() * (STREET.end - STREET.start), random() * TOP, -3 + random() * 6],
        i * 3
      );
    }
    const result = new BufferGeometry();
    result.setAttribute('position', new BufferAttribute(positions, 3));
    return result;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, rawDelta) => {
    const attribute = points.current?.geometry.getAttribute('position');
    if (!attribute) return;
    const delta = Math.min(rawDelta, 0.1);
    const array = attribute.array as Float32Array;
    for (let i = 0; i < DROPS; i++) {
      array[i * 3] -= delta * 0.4;
      array[i * 3 + 1] -= delta * (2.2 + (i % 4) * 0.3);
      if (array[i * 3 + 1] < 0) array[i * 3 + 1] += TOP;
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color="#c7d6f2" size={0.05} transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}
