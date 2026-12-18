/** La carta y el buzón: cae, el gato la recoge, la lleva y la deposita. */

interface Position {
  x: number;
  y: number;
}

type Phase = 'none' | 'falling' | 'waiting' | 'carried' | 'posting';

const FALL_TIME = 1.5;
const POST_TIME = 0.4;
/** Segundos que la banderita se queda arriba después de recibir una carta. */
const FLAG_TIME = 6;
const GROUND = -8;

export class Mail {
  phase: Phase = 'none';
  letter = { x: 0, y: 0, angle: 0, size: 1 };
  /** De 0 (abajo) a 1 (arriba). */
  flag = 0;
  /** Hay una carta nueva; el gato lo apaga cuando se entera. */
  announced = false;

  private time = 0;
  private landing = 0;
  private flagTime = 0;
  private origin: Position = { x: 0, y: 0 };

  /** `top` es la altura desde la que cae. Si ya hay una carta en camino, no envía otra. */
  send(landing: number, top: number) {
    if (this.phase !== 'none') return;
    this.phase = 'falling';
    this.announced = true;
    this.time = 0;
    this.landing = landing;
    this.origin = { x: landing, y: top };
    this.letter = { x: landing, y: top, angle: 0, size: 1 };
  }

  pickUp() {
    if (this.phase === 'waiting') this.phase = 'carried';
  }

  carryTo({ x, y }: Position, delta: number) {
    const ease = 1 - Math.exp(-28 * delta);
    this.letter.x += (x - this.letter.x) * ease;
    this.letter.y += (y - this.letter.y) * ease;
    this.letter.angle *= 1 - ease;
  }

  post() {
    if (this.phase !== 'carried') return;
    this.phase = 'posting';
    this.time = 0;
    this.origin = { x: this.letter.x, y: this.letter.y };
  }

  /** Devuelve `true` en el momento en que la carta entra al buzón. */
  update(delta: number, slot: Position) {
    const { letter, origin } = this;
    this.time += delta;
    this.flagTime = Math.max(0, this.flagTime - delta);
    this.flag += ((this.flagTime > 0 ? 1 : 0) - this.flag) * (1 - Math.exp(-9 * delta));

    if (this.phase === 'falling') {
      const progress = Math.min(1, this.time / FALL_TIME);
      const sway = 1 - progress;
      // Cae meciéndose, como un papel
      letter.x = this.landing + Math.sin(this.time * 5) * 30 * sway;
      letter.y = origin.y + (GROUND - origin.y) * progress;
      letter.angle = Math.cos(this.time * 5) * 0.5 * sway;
      if (progress === 1) this.phase = 'waiting';
    }
    if (this.phase === 'posting') {
      const progress = Math.min(1, this.time / POST_TIME);
      letter.x = origin.x + (slot.x - origin.x) * progress;
      letter.y = origin.y + (slot.y - origin.y) * progress - Math.sin(progress * Math.PI) * 8;
      letter.size = 1 - progress * 0.6;
      if (progress === 1) {
        this.phase = 'none';
        this.flagTime = FLAG_TIME;
        return true;
      }
    }
    return false;
  }
}
