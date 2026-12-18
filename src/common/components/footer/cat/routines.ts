/**
 * La historia del gato: qué hace, en qué orden y por qué.
 *
 *   quiere jugar ─▶ play     ve la lana, se acerca agachado y la empuja; la sigue y repite
 *   la lana se cayó ─▶ rescue  se asoma, se cuelga, la alcanza y la sube
 *   acaba de jugar ─▶ rest    se sienta y se asea
 *   tiene sueño ─▶ sleep     bosteza, va a casa, duerme, sale y se estira
 *   no tiene ganas ─▶ wander  pasea un poco
 *   le dan clic a la lana ─▶ search  salta lejos; él corre a buscarla y se queda con ella
 *   copian el correo ─▶ mail  recoge la carta, la lleva al buzón y la deposita
 *
 * Para cambiar su conducta basta con editar este archivo.
 */

export type Action =
  | 'sit'
  | 'notice'
  | 'groom'
  | 'yawn'
  | 'purr'
  | 'walk'
  | 'stalk'
  | 'follow'
  | 'bat'
  | 'run'
  | 'catch'
  | 'fetch'
  | 'pick'
  | 'carry'
  | 'deliver'
  | 'peek'
  | 'hang'
  | 'reach'
  | 'pull'
  | 'proud'
  | 'stretch'
  | 'settle'
  | 'nap'
  | 'wake';

/** Lugares a los que puede caminar. */
export type Place = 'home' | 'outside' | 'yarn' | 'anywhere';

export interface Step {
  action: Action;
  /** Duración mínima y máxima, en segundos. */
  seconds?: [min: number, max: number];
  to?: Place;
}

export type RoutineName = 'rest' | 'play' | 'rescue' | 'wander' | 'sleep' | 'search' | 'mail';

/** Seguir la lana que rueda y volver a empujarla. Se repite mientras tenga ganas. */
export const PUSH_AGAIN: Step[] = [
  { action: 'notice', seconds: [0.3, 0.8] },
  { action: 'follow', seconds: [8, 8] },
  { action: 'bat', seconds: [0.8, 1] },
];

export const ROUTINES: Record<RoutineName, Step[]> = {
  play: [
    { action: 'notice', seconds: [0.9, 1.5] },
    { action: 'stalk', seconds: [10, 10] },
    { action: 'bat', seconds: [0.8, 1] },
  ],
  rescue: [
    { action: 'notice', seconds: [0.9, 1.3] },
    { action: 'walk', to: 'yarn' },
    { action: 'peek', seconds: [1.1, 1.6] },
    { action: 'hang', seconds: [0.7, 1] },
    // Dos intentos fallidos y al tercero la atrapa
    { action: 'reach', seconds: [2.3, 2.3] },
    { action: 'pull', seconds: [0.8, 0.8] },
    { action: 'proud', seconds: [1.2, 1.6] },
  ],
  rest: [
    { action: 'sit', seconds: [1.2, 2.2] },
    { action: 'groom', seconds: [2.4, 4] },
    { action: 'sit', seconds: [1, 2.5] },
  ],
  wander: [
    { action: 'walk', to: 'anywhere' },
    { action: 'sit', seconds: [1.5, 3] },
  ],
  sleep: [
    { action: 'sit', seconds: [0.6, 1] },
    { action: 'yawn', seconds: [1.5, 1.8] },
    { action: 'walk', to: 'home' },
    { action: 'settle', seconds: [1.5, 1.5] },
    // Duerme hasta recuperar la energía; esto es solo el tope
    { action: 'nap', seconds: [16, 16] },
    { action: 'wake', seconds: [1, 1.4] },
    { action: 'walk', to: 'outside' },
    { action: 'stretch', seconds: [1.3, 1.7] },
    { action: 'sit', seconds: [0.8, 1.6] },
  ],
  mail: [
    { action: 'notice', seconds: [0.5, 0.7] },
    { action: 'fetch' },
    { action: 'pick', seconds: [0.45, 0.45] },
    { action: 'carry' },
    { action: 'deliver', seconds: [0.8, 0.8] },
    { action: 'purr', seconds: [2, 2.4] },
  ],
  search: [
    { action: 'notice', seconds: [0.5, 0.8] },
    { action: 'run' },
    { action: 'catch', seconds: [1.8, 2.6] },
  ],
};

/** Empujones por juego, como máximo. */
export const MAX_PUSHES = 5;
/** Probabilidad de empujar de más y que la lana se caiga, desde el segundo empujón. */
export const DROP_CHANCE = 0.7;

/** Energía que gana (+) o gasta (-) por segundo en cada acción. */
export const ENERGY: Partial<Record<Action, number>> = {
  sit: 0.004,
  groom: 0.004,
  nap: 0.06,
  walk: -0.012,
  stalk: -0.015,
  follow: -0.03,
  bat: -0.03,
  hang: -0.03,
  reach: -0.04,
  run: -0.06,
};

export const TIRED = 0.35;
export const RESTED = 0.96;

export interface Mood {
  energy: number;
  /** Sube con el tiempo y baja al jugar, de 0 a 1. */
  playfulness: number;
  previous: RoutineName | null;
}

export function chooseRoutine({ energy, playfulness, previous }: Mood): RoutineName {
  // Después de una actividad intensa siempre hay una pausa
  if (previous === 'play' || previous === 'rescue' || previous === 'search') return 'rest';
  if (energy < TIRED) return 'sleep';
  return previous === 'wander' || Math.random() < playfulness ? 'play' : 'wander';
}
