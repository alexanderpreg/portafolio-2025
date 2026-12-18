import type { ThreeEvent } from '@react-three/fiber';
import { type ReactNode, useCallback, useRef } from 'react';

function setCursor(event: ThreeEvent<PointerEvent>, cursor: string) {
  (event.nativeEvent.target as HTMLElement).style.cursor = cursor;
}

/** Grupo que se puede tocar: muestra la manito y no deja pasar el clic a lo de atrás. */
export function Clickable({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <group
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onClick();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setCursor(event, 'pointer');
      }}
      onPointerOut={(event) => setCursor(event, '')}
    >
      {children}
    </group>
  );
}

/**
 * Recuerda cuándo se tocó un objeto. `poke` se llama en el clic y `since` dentro de
 * useFrame, con el reloj de la escena: devuelve los segundos desde el último toque.
 */
export function usePoke() {
  const pending = useRef(false);
  const pokedAt = useRef<number | null>(null);

  const poke = useCallback(() => {
    pending.current = true;
  }, []);
  const since = useCallback((now: number) => {
    if (pending.current) {
      pending.current = false;
      pokedAt.current = now;
    }
    return pokedAt.current === null ? Infinity : now - pokedAt.current;
  }, []);

  return { poke, since };
}
