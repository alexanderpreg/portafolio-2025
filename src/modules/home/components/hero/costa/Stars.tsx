'use client';

import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry } from 'three';
import { seeded } from './seeded';

/** Estrellas fijas en el cielo de Lima, de una sola geometría. */
export function Stars() {
  const geometry = useMemo(() => {
    const random = seeded(7);
    const positions = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      positions.set([(random() - 0.5) * 80, 4 + random() * 16, -18 - random() * 10], i * 3);
    }
    const result = new BufferGeometry();
    result.setAttribute('position', new BufferAttribute(positions, 3));
    return result;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#dbe7ff" size={0.09} transparent opacity={0.85} />
    </points>
  );
}
