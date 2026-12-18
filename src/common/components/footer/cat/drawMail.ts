import type { Mail } from './mail';

const INK = '#17110d';

/** Ranura del buzón, respecto a su base. */
export const SLOT = { x: -12, y: -45 };

/** El origen está en la cuerda, al pie del poste. `flag` va de 0 a 1. */
export function drawMailbox(ctx: CanvasRenderingContext2D, flag: number) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#8a94a8';
  ctx.beginPath();
  ctx.rect(-3.5, -32, 7, 32);
  ctx.fill();
  ctx.stroke();

  // Banderita: gira desde la base cuando llega una carta
  ctx.save();
  ctx.translate(13, -42);
  ctx.rotate((1 - flag) * (Math.PI / 2));
  ctx.fillStyle = '#fb7185';
  const pennant = new Path2D('M-1.5 0 V-26 H11 V-17 H1.5 V0Z');
  ctx.fill(pennant);
  ctx.stroke(pennant);
  ctx.restore();

  const box = new Path2D('M-20 -30 V-46 A11 11 0 0 1 -9 -57 H11 A11 11 0 0 1 22 -46 V-30Z');
  ctx.fillStyle = '#2f5fb3';
  ctx.fill(box);
  ctx.stroke(box);
  // Tapa delantera con la ranura
  const door = new Path2D('M-20 -30 V-46 A10 11 0 0 1 0 -46 V-30Z');
  ctx.fillStyle = '#3b82f6';
  ctx.fill(door);
  ctx.stroke(door);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-16, -46, 12, 3, 1.5);
  ctx.fill();
  ctx.restore();
}

export function drawLetter(ctx: CanvasRenderingContext2D, { letter }: Mail) {
  ctx.save();
  ctx.translate(letter.x, letter.y);
  ctx.rotate(letter.angle);
  ctx.scale(letter.size, letter.size);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-12, -8, 24, 16, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.stroke(new Path2D('M-11.5 -7 L0 1.5 L11.5 -7'));
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.arc(0, 1.5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
