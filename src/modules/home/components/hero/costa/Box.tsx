import type { ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type BoxProps = Omit<ThreeElements['mesh'], 'args' | 'geometry'> & {
  size: [width: number, height: number, depth: number];
  color: string;
  radius?: number;
};

/** Caja con bordes redondeados: la pieza básica de la escena. */
export function Box({ size, color, radius = 0.03, children, ...props }: BoxProps) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 3, radius),
    [width, height, depth, radius]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      <meshStandardMaterial color={color} roughness={0.85} />
      {children}
    </mesh>
  );
}
