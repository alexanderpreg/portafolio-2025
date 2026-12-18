/**
 * Poses del esqueleto. Unidades locales: el gato mira hacia +X, la cuerda está
 * en y = 0 y los valores positivos de Y quedan por debajo de ella.
 */

type Point = [x: number, y: number];

export interface Pose {
  hip: Point;
  mid: Point;
  chest: Point;
  head: Point;
  headAngle: number;
  hindNear: Point;
  hindFar: Point;
  frontNear: Point;
  frontFar: Point;
  /** Ángulo con el que nace la cola: PI es hacia atrás, PI / 2 hacia abajo. */
  tail: number;
  /** Cuánto se enrosca hasta la punta. */
  curl: number;
  /** Amplitud del vaivén de la cola. */
  sway: number;
  /** Apertura de los párpados: 1 abiertos, 0.5 con flojera, 0 cerrados. */
  eyes: number;
  /** 0 cerrada, 1 bostezo completo. */
  mouth: number;
}

const wave = (value: number) => Math.sin(value * Math.PI * 2);

/** Recorrido de una pata: apoyo en el suelo y luego paso por el aire. */
function step(phase: number, base: number, stride: number, lift: number, duty: number): Point {
  const p = ((phase % 1) + 1) % 1;
  if (p < duty) return [base + stride * (0.5 - p / duty), 0];
  const swing = (p - duty) / (1 - duty);
  const eased = swing * swing * (3 - 2 * swing);
  return [base + stride * (eased - 0.5), -Math.sin(swing * Math.PI) * lift];
}

export const WALK = { stride: 24, duty: 0.62 };
export const RUN = { stride: 46, duty: 0.4 };

/** `amount` va de 0 (de pie) a 1 (zancada completa). */
export function walkPose(phase: number, amount = 1): Pose {
  const bob = wave(phase * 2) * 1.2 * amount;
  const leg = (offset: number, base: number) =>
    step(phase + offset, base, WALK.stride * amount, 7 * amount, WALK.duty);
  return {
    hip: [-17, -28 - bob],
    mid: [-2, -27.5],
    chest: [14, -28 + bob],
    head: [29 + bob * 0.5, -39 + bob * 0.7],
    headAngle: 0.04 + bob * 0.02,
    hindNear: leg(0, -19),
    frontNear: leg(0.25, 15),
    hindFar: leg(0.5, -17),
    frontFar: leg(0.75, 17),
    tail: 3.75,
    curl: 1.5,
    sway: 0.35,
    eyes: 0.5,
    mouth: 0,
  };
}

/** Acechar: el mismo paso, con el cuerpo pegado al suelo y la cabeza baja. */
export function stalkPose(phase: number, amount: number): Pose {
  const walk = walkPose(phase, amount);
  const sink = ([x, y]: Point, by: number): Point => [x, y + by];
  return {
    ...walk,
    hip: sink(walk.hip, 7),
    mid: sink(walk.mid, 10),
    chest: sink(walk.chest, 12),
    head: [walk.head[0] + 2, -21],
    headAngle: 0,
    tail: 3.1,
    curl: 0.7,
    sway: 0.6,
    eyes: 0.95,
  };
}

export function runPose(phase: number): Pose {
  const flex = wave(phase);
  return {
    hip: [-18 + flex * 2.5, -25 - flex * 2],
    mid: [-1, -27 - flex * 3.5],
    chest: [15 - flex * 2.5, -25 + flex * 2],
    head: [31 - flex * 2, -32 + flex * 1.5],
    headAngle: 0.08,
    hindNear: step(phase, -15, RUN.stride, 11, RUN.duty),
    hindFar: step(phase + 0.1, -13, RUN.stride, 11, RUN.duty),
    frontNear: step(phase + 0.5, 16, RUN.stride, 12, RUN.duty),
    frontFar: step(phase + 0.6, 18, RUN.stride, 12, RUN.duty),
    tail: 3.35,
    curl: 0.5,
    sway: 0.25,
    eyes: 0.8,
    mouth: 0,
  };
}

export function sitPose(time: number): Pose {
  const breath = Math.sin(time * 1.8) * 0.5;
  return {
    hip: [-11, -11.5],
    mid: [-7, -24 - breath],
    chest: [4, -34 - breath],
    head: [11, -50 - breath],
    headAngle: 0,
    hindNear: [1, 0],
    hindFar: [4, 0],
    frontNear: [9, 0],
    frontFar: [12.5, 0],
    tail: 3.0,
    curl: 1.9,
    sway: 0.3,
    eyes: 0.48,
    mouth: 0,
  };
}

export function loafPose(time: number): Pose {
  const breath = Math.sin(time * 1.3) * 0.7;
  return {
    hip: [-13, -11.5],
    mid: [0, -14.5 - breath],
    chest: [12, -12],
    head: [25, -15 - breath * 0.4],
    headAngle: 0.12,
    hindNear: [-5, 0],
    hindFar: [-3, 0],
    frontNear: [23, -0.5],
    frontFar: [25, -0.5],
    tail: 2.9,
    curl: 0.9,
    sway: 0.08,
    eyes: 0,
    mouth: 0,
  };
}

export function crouchPose(time: number): Pose {
  const wiggle = Math.sin(time * 22) * 1.5;
  return {
    hip: [-15 + wiggle, -19],
    mid: [0, -15],
    chest: [14, -11.5],
    head: [27, -16],
    headAngle: -0.05,
    hindNear: [-14, 0],
    hindFar: [-11, 0],
    frontNear: [21, 0],
    frontFar: [24, 0],
    tail: 3.2,
    curl: 0.8,
    sway: 0.9,
    eyes: 0.9,
    mouth: 0,
  };
}

/** Momento del manotazo en el que la pata toca la lana, en segundos. */
export const BAT_CONTACT = 0.46;

/** Levanta la pata, apunta y empuja. `reach` es la distancia a la que está la lana. */
export function batPose(time: number, reach: number): Pose {
  const push = Math.min(1, Math.max(0, (time - 0.34) / 0.14));
  return {
    hip: [-14, -15],
    mid: [-3, -22],
    chest: [9 + push * 2, -25],
    head: [19 + push * 2, -36 + push * 2],
    headAngle: 0.28,
    hindNear: [-9, 0],
    hindFar: [-6, 0],
    frontNear: [reach - 12 + push * 9, -19 + push * 12],
    frontFar: [13, 0],
    tail: 3.3,
    curl: 1.4,
    sway: 0.7,
    eyes: 0.8,
    mouth: 0,
  };
}

export function peekPose(): Pose {
  return {
    hip: [-16, -24],
    mid: [-2, -18],
    chest: [11, -9],
    head: [20, 4],
    headAngle: 0.75,
    hindNear: [-16, 0],
    hindFar: [-13, 0],
    frontNear: [11, 0],
    frontFar: [14, 0],
    tail: 4.2,
    curl: 1.2,
    sway: 0.5,
    eyes: 0.9,
    mouth: 0,
  };
}

export function hangPose(time: number): Pose {
  const swing = Math.sin(time * 2.1);
  const kick = Math.sin(time * 4.2);
  return {
    hip: [-2 + swing * 4, 50],
    mid: [-2.5 + swing * 2.6, 37],
    chest: [-1 + swing * 1.3, 25],
    head: [14 + swing, 22],
    headAngle: -0.15,
    hindNear: [3 + swing * 5 + kick * 4, 81 - Math.max(0, kick) * 7],
    hindFar: [-1 + swing * 5 - kick * 4, 81 - Math.max(0, -kick) * 7],
    frontNear: [-3, 0],
    frontFar: [4, 0],
    tail: 2,
    curl: 2.3,
    sway: 0.5,
    eyes: 1,
    mouth: 0,
  };
}

/** Colgado de una pata, estira la otra hacia la lana. `swipe` va de 0 a 1. */
export function reachPose(time: number, target: Point, swipe: number): Pose {
  const hang = hangPose(time);
  // Se balancea hacia la lana para ganar distancia
  const chest: Point = [1 + swipe * 7, 25];
  const dx = target[0] - chest[0];
  const dy = target[1] - chest[1];
  // La pata no llega más lejos de lo que mide
  const length = Math.min(1, 31 / (Math.hypot(dx, dy) || 1));
  const to: Point = [chest[0] + dx * length, chest[1] + dy * length + 3];
  return {
    ...hang,
    hip: [hang.hip[0] - swipe * 3, hang.hip[1]],
    chest,
    head: [10 + swipe * 4, 16],
    headAngle: 0.2,
    frontNear: [10 + (to[0] - 10) * swipe, 40 + (to[1] - 40) * swipe],
  };
}

export function pullPose(): Pose {
  return {
    hip: [-9, 14],
    mid: [-5, 0],
    chest: [4, -13],
    head: [16, -25],
    headAngle: -0.2,
    hindNear: [-3, 2],
    hindFar: [-9, 26],
    frontNear: [11, 0],
    frontFar: [5, 0],
    tail: 2,
    curl: 1.1,
    sway: 0.4,
    eyes: 0.7,
    mouth: 0,
  };
}

export function stretchPose(): Pose {
  return {
    hip: [-15, -30],
    mid: [-1, -21],
    chest: [13, -11],
    head: [25, -14],
    headAngle: -0.25,
    hindNear: [-17, 0],
    hindFar: [-14, 0],
    frontNear: [30, 0],
    frontFar: [33, 0],
    tail: 4.4,
    curl: 1.3,
    sway: 0.3,
    eyes: 0,
    mouth: 0,
  };
}

/** Se estira hacia el buzón para dejar la carta. */
export function deliverPose(time: number): Pose {
  return {
    ...sitPose(time),
    hip: [-11, -16],
    chest: [7, -36],
    head: [17, -52],
    headAngle: -0.1,
    frontNear: [20, -24],
    tail: 3.0,
    sway: 0.7,
    eyes: 0.8,
  };
}

/** Algo llamó su atención: se yergue y abre los ojos. */
export function noticePose(time: number): Pose {
  const sit = sitPose(time);
  return {
    ...sit,
    chest: [5, -36],
    head: [14, -53],
    tail: 3.0,
    curl: 1.4,
    sway: 0.75,
    eyes: 0.95,
  };
}

/** Se lame la pata y se la pasa por la cara. */
export function groomPose(time: number): Pose {
  const lick = Math.sin(time * 8);
  return {
    ...sitPose(time),
    chest: [4, -33],
    head: [12 + lick * 1.5, -47 + lick * 2.2],
    headAngle: 0.16 + lick * 0.16,
    frontNear: [25 - lick * 2, -36 + lick * 6],
    // Con los ojos cerrados parecería dormido
    eyes: 0.55,
  };
}

export function yawnPose(time: number, duration: number): Pose {
  const amount = Math.sin(Math.min(1, time / duration) * Math.PI) ** 0.7;
  return {
    ...sitPose(time),
    head: [11 - amount * 2, -50 - amount * 2],
    headAngle: -0.38 * amount,
    eyes: 0.45 * (1 - amount),
    mouth: amount,
  };
}

export function purrPose(time: number): Pose {
  const sit = sitPose(time);
  return {
    ...sit,
    head: [13, -51 + Math.sin(time * 5) * 0.8],
    headAngle: -0.16 + Math.sin(time * 2.6) * 0.1,
    sway: 0.7,
    eyes: 0,
  };
}

/** Mezcla dos poses sin modificarlas. */
export function mixPoses(from: Pose, to: Pose, amount: number): Pose {
  const result = structuredClone(from);
  blendPose(result, to, amount);
  return result;
}

/** Acerca `current` a `target`; así una pose se funde con la siguiente. */
export function blendPose(current: Pose, target: Pose, amount: number) {
  for (const key of Object.keys(target) as (keyof Pose)[]) {
    const from = current[key];
    const to = target[key];
    if (Array.isArray(from) && Array.isArray(to)) {
      from[0] += (to[0] - from[0]) * amount;
      from[1] += (to[1] - from[1]) * amount;
    } else {
      (current[key] as number) += ((to as number) - (from as number)) * amount;
    }
  }
}
