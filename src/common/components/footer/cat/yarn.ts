/** Bola de lana con su hilo: cadena de partículas con integración de Verlet. */

interface Particle {
  x: number;
  y: number;
  previousX: number;
  previousY: number;
}

export const YARN_RADIUS = 9;

const SEGMENTS = 15;
const SEGMENT_LENGTH = 6;
const GRAVITY = 1000;
const STEP = 1 / 120;
/** La bola pesa más que el hilo, así que cede menos. */
const BALL_SHARE = 0.12;
/** Velocidad del salto por cada píxel que debe recorrer, contando rebotes y lo que rueda. */
const HOP_PACE = 1.25;
/** Punto del hilo que se engancha en la cuerda cuando la bola se cae. */
const HOOK_INDEX = 7;
/** Hasta dónde puede rodar la bola hacia la izquierda. */
const LEFT = 30;

interface Position {
  x: number;
  y: number;
}

export class Yarn {
  /** El primer punto es la bola; el último, la punta libre del hilo. */
  readonly points: Particle[];
  angle = 0;
  /** Acaba de saltar por un clic; el gato lo apaga cuando se entera. */
  hopped = false;
  /** Dónde quedó enganchado el hilo si la bola cuelga bajo la cuerda. */
  hook: number | null = null;
  /** Posición a la que el gato lleva la bola mientras la tiene agarrada. */
  grip: Position | null = null;
  private pending = 0;

  constructor(x: number) {
    this.points = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const px = x + i * SEGMENT_LENGTH;
      const py = i === 0 ? -YARN_RADIUS : this.restHeight(i);
      return { x: px, y: py, previousX: px, previousY: py };
    });
  }

  get ball() {
    return this.points[0];
  }

  /** Velocidad horizontal de la bola en píxeles por segundo. */
  get speed() {
    return (this.ball.x - this.ball.previousX) / STEP;
  }

  /** Dónde se engancharía el hilo si la bola se cayera ahora. */
  get hookSpot() {
    return this.points[HOOK_INDEX].x;
  }

  /** La bola resbala de la cuerda y queda colgando de su hilo. */
  fall(vx: number) {
    this.hook = this.hookSpot;
    this.kick(vx, 0);
  }

  /** ¿Alguna parte de la lana o del hilo pasa cerca de este punto? */
  isNear({ x, y }: Position, radius: number) {
    return this.points.some(
      (point, i) => Math.hypot(point.x - x, point.y - y) < radius + (i ? 0 : YARN_RADIUS)
    );
  }

  /** Salta hacia `x` y termina de llegar rodando. */
  hopTo(x: number) {
    this.hook = null;
    this.grip = null;
    this.hopped = true;
    const vx = (x - this.ball.x) * HOP_PACE;
    // Vuela completa, con el hilo detrás; si solo saltara la bola, el hilo la frenaría
    this.points.forEach((point, i) => {
      const lift = 1 - (i / SEGMENTS) * 0.35;
      point.previousX = point.x - vx * STEP;
      point.previousY = point.y + 400 * lift * STEP;
    });
  }

  kick(vx: number, vy: number) {
    this.ball.previousX = this.ball.x - vx * STEP;
    this.ball.previousY = this.ball.y - vy * STEP;
    // Sacude el hilo para que se vea suelto
    this.points.forEach((point, i) => {
      if (i) point.previousY += Math.random() * 1.6;
    });
  }

  /** `right` es hasta dónde puede rodar la bola. */
  update(delta: number, right: number) {
    this.pending += delta;
    while (this.pending >= STEP) {
      this.pending -= STEP;
      this.simulate(right);
    }
  }

  /** Ondas suaves, para que el hilo en reposo no sea una recta sobre la cuerda. */
  private restHeight(index: number) {
    return -1.5 - Math.abs(Math.sin(index * 0.75)) * 5;
  }

  private simulate(right: number) {
    const { points, ball, hook, grip } = this;

    points.forEach((point, i) => {
      const onFloor = point.y >= (i ? this.restHeight(i) : -YARN_RADIUS) - 0.5;
      const air = hook !== null ? 0.99 : 0.997;
      const drag = onFloor ? (i ? 0.93 : 0.991) : air;
      const vx = (point.x - point.previousX) * drag;
      const vy = (point.y - point.previousY) * air;
      point.previousX = point.x;
      point.previousY = point.y;
      point.x += vx;
      point.y += vy + GRAVITY * STEP * STEP;
    });

    if (grip) {
      const dx = grip.x - ball.previousX;
      const dy = grip.y - ball.previousY;
      const reach = Math.min(1, 7 / Math.max(1, Math.hypot(dx, dy)));
      ball.x = ball.previousX + dx * reach;
      ball.y = ball.previousY + dy * reach;
    }

    for (let iteration = 0; iteration < 14; iteration++) {
      if (hook !== null) {
        points[HOOK_INDEX].x = hook;
        points[HOOK_INDEX].y = 0;
      }
      for (let i = 0; i < SEGMENTS; i++) {
        const a = points[i];
        const b = points[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy) || 0.001;
        if (distance < SEGMENT_LENGTH) continue;
        const excess = (distance - SEGMENT_LENGTH) / distance;
        const shareA = i === 0 ? (grip ? 0 : BALL_SHARE) : 0.5;
        a.x += dx * excess * shareA;
        a.y += dy * excess * shareA;
        b.x -= dx * excess * (1 - shareA);
        b.y -= dy * excess * (1 - shareA);
      }
    }

    points.forEach((point, i) => {
      // Lo que cuelga del gancho no toca la cuerda
      if (hook !== null && i <= HOOK_INDEX) return;
      const floor = i ? this.restHeight(i) : -YARN_RADIUS;
      const rising = point.previousY - point.y > 1;
      if (point.y > floor + 6) {
        if (rising) return;
        // Venía de abajo: sube poco a poco en vez de aparecer sobre la cuerda
        point.y -= 2.5;
        point.previousY = point.y;
      } else if (point.y > floor) {
        const fall = point.y - point.previousY;
        point.y = floor;
        // Solo la bola rebota
        point.previousY = i === 0 && fall > 0.6 ? floor + fall * 0.45 : floor;
      }
    });

    const limit = right - YARN_RADIUS - 6;
    if (!grip && (ball.x < LEFT || ball.x > limit)) {
      const vx = ball.x - ball.previousX;
      ball.x = Math.min(Math.max(ball.x, LEFT), limit);
      ball.previousX = ball.x + vx * 0.6;
    }
    this.angle += (ball.x - ball.previousX) / YARN_RADIUS;
  }
}
