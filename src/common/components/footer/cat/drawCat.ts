import type { Cat } from './catBrain';

type Point = readonly [x: number, y: number];

const INK = '#17110d';
const FUR = '#f39a3c';
const FUR_FAR = '#cf7626';
const STRIPE = '#8a4316';
const CREAM = '#fff0d6';
const COLLAR = '#3b82f6';

const TAIL_SEGMENTS = 10;
const TAIL_LENGTH = 5;
/** Radio del cuerpo en cadera, barriga y pecho: gordito. */
const BODY = { hip: 14.5, mid: 15.5, chest: 13 };

/** Forma orgánica que pasa por los puntos con un grosor distinto en cada uno. */
function tube(points: Point[], radii: number[]): Path2D {
  const left: Point[] = [];
  const right: Point[] = [];
  const samples = 6;
  const last = points.length - 1;
  const at = (i: number) => points[Math.min(Math.max(i, 0), last)];

  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = i === 0 ? 0 : 1; s <= samples; s++) {
      const t = s / samples;
      // Spline de Catmull-Rom y su tangente
      const curve = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      const tangent = (k: 0 | 1) =>
        0.5 *
        (p2[k] -
          p0[k] +
          2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t +
          3 * (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t);
      const [dx, dy] = [tangent(0), tangent(1)];
      const length = Math.hypot(dx, dy) || 1;
      const eased = t * t * (3 - 2 * t);
      const radius = radii[i] + (radii[i + 1] - radii[i]) * eased;
      const [x, y] = [curve(0), curve(1)];
      left.push([x - (dy / length) * radius, y + (dx / length) * radius]);
      right.push([x + (dy / length) * radius, y - (dx / length) * radius]);
    }
  }

  const path = new Path2D();
  [...left, ...right.reverse()].forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  return path;
}

function dot([x, y]: Point, radiusX: number, radiusY = radiusX, rotation = 0): Path2D {
  const path = new Path2D();
  path.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  return path;
}

/** Articulación intermedia de una pata de dos huesos. `bend` elige hacia qué lado dobla. */
function joint(from: Point, to: Point, upper: number, lower: number, bend: 1 | -1): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.min(Math.hypot(dx, dy) || 0.01, upper + lower - 0.01);
  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  const angle = Math.atan2(dy, dx);
  return [
    from[0] + Math.cos(angle) * along + Math.sin(angle) * height * bend,
    from[1] + Math.sin(angle) * along - Math.cos(angle) * height * bend,
  ];
}

/** Sobre la cuerda, codos y rodillas no la atraviesan ni sobresalen del lomo. */
function keepInside([x, y]: Point, top: Point, grounded: boolean): Point {
  return grounded ? [x, Math.min(Math.max(y, top[1] + 1), -7)] : [x, y];
}

interface Leg {
  shape: Path2D;
  paw: Path2D;
}

function hindLeg(hip: Point, paw: Point, grounded: boolean): Leg {
  const ankle: Point = [paw[0] - 2.5, paw[1] - 7];
  const knee = keepInside(joint(hip, ankle, 12, 12, 1), hip, grounded);
  return {
    shape: tube([hip, knee, ankle], [10.5, 8, 5.2]),
    paw: dot([paw[0] + 1.5, paw[1] - 3.6], 7, 4),
  };
}

function frontLeg(chest: Point, paw: Point, grounded: boolean): Leg {
  const top: Point = [chest[0] + 1, chest[1] + 2];
  const wrist: Point = [paw[0], paw[1] - 4];
  const elbow = keepInside(joint(top, wrist, 12, 13, -1), top, grounded);
  return {
    shape: tube([top, elbow, wrist], [8, 6, 4.8]),
    paw: dot([paw[0] + 1, paw[1] - 3.6], 6, 4),
  };
}

function tailPoints(cat: Cat, hip: Point, mid: Point, time: number) {
  const { tail: start, curl, sway } = cat.pose;
  const length = Math.hypot(hip[0] - mid[0], hip[1] - mid[1]) || 1;
  let x = hip[0] + ((hip[0] - mid[0]) / length) * 10;
  let y = hip[1] + ((hip[1] - mid[1]) / length) * 10;
  const points: Point[] = [hip, [x, y]];
  const radii = [6, 5];
  // Sobre la cuerda, la cola descansa en ella en vez de atravesarla
  const rests = !cat.hanging && cat.state !== 'stretch';

  for (let i = 1; i <= TAIL_SEGMENTS; i++) {
    const progress = i / TAIL_SEGMENTS;
    const angle =
      start + curl * progress * progress + Math.sin(time * 2 - i * 0.5) * sway * progress;
    x += Math.cos(angle) * TAIL_LENGTH;
    y += Math.sin(angle) * TAIL_LENGTH;
    if (rests) y = Math.min(y, -5);
    points.push([x, y]);
    radii.push(4.8);
  }
  return { points, radii };
}

/** Rayas que bajan desde el lomo, siguiendo la curva del cuerpo. */
function stripes(hip: Point, mid: Point, chest: Point): Path2D {
  const path = new Path2D();
  for (const [from, to, t, radius] of [
    [hip, mid, 0.25, BODY.hip],
    [hip, mid, 0.8, BODY.mid],
    [mid, chest, 0.35, BODY.mid - 0.5],
  ] as const) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy) || 1;
    const [ux, uy] = [dx / length, dy / length];
    const x = from[0] + dx * t;
    const y = from[1] + dy * t;
    const edge = radius + 0.5;
    const depth = radius * 0.3;
    path.moveTo(x - ux * 2.6 + uy * edge, y - uy * 2.6 - ux * edge);
    path.lineTo(x + ux * 2.6 + uy * edge, y + uy * 2.6 - ux * edge);
    path.lineTo(x + uy * depth, y - ux * depth);
    path.closePath();
  }
  return path;
}

function drawHead(ctx: CanvasRenderingContext2D, open: number, mouth: number) {
  const ears = new Path2D(
    'M-14 -5 Q-15.5 -17 -10.5 -21.5 Q-4 -19 -1.5 -11Z M4 -11 Q8 -19.5 14 -20.5 Q17.5 -15 14.5 -4Z'
  );
  const skull = dot([0, 0], 17, 13.5);
  const cheeks = dot([1, 5], 18, 10);
  const shapes = [ears, skull, cheeks];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  shapes.forEach((shape) => ctx.stroke(shape));
  ctx.fillStyle = FUR;
  shapes.forEach((shape) => ctx.fill(shape));

  ctx.fillStyle = '#f7b9a5';
  ctx.fill(new Path2D('M-11.8 -8.5 Q-12.6 -15 -10 -18 Q-6.6 -16 -5 -11.5Z'));
  ctx.fill(new Path2D('M8 -11.5 Q10.4 -16.4 13.4 -17.2 Q14.8 -13 13.2 -8Z'));
  ctx.fillStyle = STRIPE;
  ctx.fill(new Path2D('M-1 -13.4 H2.6 L1.2 -8Z M-6.6 -12 L-3.6 -13.2 L-3.4 -8.6Z'));
  ctx.fill(new Path2D('M-17.6 2 L-10.5 4 L-17 5.4Z M-16.4 8 L-10 7.6 L-14.4 11.2Z'));

  // Ojos grandes; el párpado a media asta le da la cara de flojera
  for (const x of [-2.6, 8.4]) {
    const eye = dot([x, -2.6], 5, 6);
    ctx.save();
    ctx.lineWidth = 1.2;
    if (open > 0.15) {
      ctx.fillStyle = '#fffdf6';
      ctx.fill(eye);
      ctx.save();
      ctx.clip(eye);
      ctx.fillStyle = '#4d9a5b';
      ctx.fill(dot([x + 1.3, -1.2], 2.9, 3.4));
      ctx.fillStyle = INK;
      ctx.fill(dot([x + 1.5, -1.2], 1.5, 2.3));
      const lid = -8.6 + (1 - open) * 12;
      ctx.fillStyle = '#e08a30';
      ctx.fillRect(x - 6, -10, 12, lid + 10);
      ctx.beginPath();
      ctx.moveTo(x - 6, lid);
      ctx.lineTo(x + 6, lid);
      ctx.stroke();
      ctx.restore();
      ctx.stroke(eye);
    } else {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, -3.4, 4, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  const muzzle = [dot([0.2, 7.4], 6, 4.6), dot([8.2, 7.4], 6, 4.6)];
  ctx.fillStyle = CREAM;
  muzzle.forEach((shape) => ctx.fill(shape));
  ctx.fillStyle = '#e8756a';
  ctx.fill(dot([4.4, 3.8], 2.7, 1.9));
  ctx.lineWidth = 1.1;
  ctx.stroke(new Path2D('M4.4 5.6 V7.6 M-1.4 9 Q1.6 12 4.4 7.6 Q7.2 12 10.4 9'));
  if (mouth > 0.08) {
    const jaw = dot([4.4, 8.5 + mouth * 2.5], 4 + mouth * 1.6, mouth * 6.5);
    ctx.fillStyle = '#5b1f24';
    ctx.fill(jaw);
    ctx.save();
    ctx.clip(jaw);
    ctx.fillStyle = '#f08d86';
    ctx.fill(dot([4.4, 10 + mouth * 6], 4.4, 4));
    ctx.restore();
    ctx.stroke(jaw);
  }
  ctx.strokeStyle = '#cfd5e1';
  ctx.lineWidth = 0.7;
  ctx.stroke(new Path2D('M12 6.8 L24 4.6 M12 8.8 L23.4 10 M-4 6.8 L-17 5.6 M-4 8.8 L-16 11'));
}

/** `time` mueve la cola y el parpadeo. El origen del contexto debe estar en la cuerda. */
export function drawCat(ctx: CanvasRenderingContext2D, cat: Cat, time: number) {
  const { pose } = cat;
  const grounded = !cat.hanging;
  // La barriga se apoya en la cuerda, no la atraviesa
  const rest = ([x, y]: Point, radius: number): Point => [x, grounded ? Math.min(y, -radius) : y];
  const hip = rest(pose.hip, BODY.hip);
  const mid = rest(pose.mid, BODY.mid);
  const chest = rest(pose.chest, BODY.chest);
  const head = rest(pose.head, 14);
  const neck: Point = [(chest[0] + head[0]) / 2, (chest[1] + head[1]) / 2 + 1];

  const farLegs = [hindLeg(hip, pose.hindFar, grounded), frontLeg(chest, pose.frontFar, grounded)];
  const nearLegs = [
    hindLeg(hip, pose.hindNear, grounded),
    frontLeg(chest, pose.frontNear, grounded),
  ];
  const tail = tailPoints(cat, hip, mid, time);
  const tip = tail.points[tail.points.length - 1];
  const tailShapes = [tube(tail.points, tail.radii), dot(tip, 4.8)];
  const torso = [
    tube([hip, mid, chest, neck], [BODY.hip, BODY.mid, BODY.chest, 10]),
    dot(hip, BODY.hip),
    dot(chest, BODY.chest),
  ];

  ctx.save();
  ctx.translate(cat.x, 0);
  // Al girar se encoge un poco, pero nunca queda plano como una hoja
  const turn = Math.max(Math.abs(cat.turn), 0.5) * (Math.sign(cat.turn) || cat.facing);
  ctx.scale(cat.scale * turn, cat.scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  /** Contornos primero y rellenos después: las piezas se funden en una silueta. */
  const paint = (shapes: Path2D[], fill: string) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    shapes.forEach((shape) => ctx.stroke(shape));
    ctx.fillStyle = fill;
    shapes.forEach((shape) => ctx.fill(shape));
  };

  farLegs.forEach(({ shape, paw }) => {
    paint([shape], FUR_FAR);
    paint([paw], '#d9c8a8');
  });

  paint(tailShapes, FUR);
  ctx.fillStyle = STRIPE;
  for (const i of [4, 7]) ctx.fill(tube(tail.points.slice(i, i + 2), [4.9, 4.9]));
  ctx.fill(tube(tail.points.slice(-2), [4.9, 4.9]));
  ctx.fill(dot(tip, 4.9));

  nearLegs.forEach(({ paw }) => paint([paw], CREAM));
  paint([...torso, ...nearLegs.map(({ shape }) => shape)], FUR);
  nearLegs.forEach(({ paw }) => {
    ctx.fillStyle = CREAM;
    ctx.fill(paw);
  });
  ctx.fillStyle = STRIPE;
  ctx.fill(stripes(hip, mid, chest));

  // Collar con cascabel
  const around = Math.atan2(head[1] - chest[1], head[0] - chest[0]) + Math.PI / 2;
  ctx.save();
  ctx.translate(neck[0], neck[1]);
  ctx.rotate(around);
  ctx.strokeStyle = COLLAR;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-10.5, 2);
  ctx.quadraticCurveTo(0, 7, 10.5, 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(head[0], head[1]);
  ctx.rotate(pose.headAngle);
  const blinking = time % 4.3 < 0.12;
  drawHead(ctx, blinking ? 0 : pose.eyes, pose.mouth);
  ctx.restore();

  // El cascabel cuelga por delante del mentón
  ctx.fillStyle = '#ffd25e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  const bell = dot([head[0] + 3, Math.min(head[1] + 17.5, grounded ? -4 : Infinity)], 3.2);
  ctx.fill(bell);
  ctx.stroke(bell);
  ctx.restore();

  if (cat.heart > 0) drawHeart(ctx, cat);
  if (cat.state === 'nap') drawSnore(ctx, cat, time);
}

function drawHeart(ctx: CanvasRenderingContext2D, cat: Cat) {
  const progress = 1 - cat.heart;
  ctx.save();
  ctx.translate(
    cat.x + cat.pose.head[0] * cat.turn * cat.scale,
    cat.pose.head[1] * cat.scale - 30 - progress * 22
  );
  ctx.scale(0.7 + progress * 0.5, 0.7 + progress * 0.5);
  ctx.globalAlpha = Math.min(1, cat.heart * 2);
  ctx.fillStyle = '#fb7185';
  ctx.fill(new Path2D('M0 7 C-12 -1 -7 -10 0 -4 C7 -10 12 -1 0 7Z'));
  ctx.restore();
}

function drawSnore(ctx: CanvasRenderingContext2D, cat: Cat, time: number) {
  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const progress = (time * 0.3 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.9;
    ctx.font = `700 ${9 + progress * 8}px sans-serif`;
    const drift = Math.sin(progress * 6 + i) * 4;
    ctx.fillText('z', cat.x + cat.facing * (66 + progress * 12) + drift, -26 - progress * 52);
  }
  ctx.restore();
}
