/** Casita del gato. El origen está en la cuerda, al centro de la puerta. */

export const HOUSE_HALF_WIDTH = 60;

const INK = '#17110d';
const WALL_TOP = -62;

function doorway(path: Path2D) {
  path.moveTo(-43, 0);
  path.lineTo(-43, -28);
  path.bezierCurveTo(-43, -62, 43, -62, 43, -28);
  path.lineTo(43, 0);
  path.closePath();
}

/** Interior: va detrás del gato. */
export function drawHouseBack(ctx: CanvasRenderingContext2D) {
  const inside = new Path2D();
  doorway(inside);
  ctx.fillStyle = '#2a2230';
  ctx.fill(inside);
  // Cojín
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.roundRect(-40, -7, 80, 7, 3.5);
  ctx.fill();
}

/** Fachada y techo: van delante, así el gato se asoma por la puerta. */
export function drawHouseFront(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;

  const wall = new Path2D();
  wall.rect(-53, WALL_TOP, 106, -WALL_TOP);
  doorway(wall);
  ctx.fillStyle = '#d9dee8';
  ctx.fill(wall, 'evenodd');
  // Tablas
  ctx.save();
  ctx.clip(wall, 'evenodd');
  ctx.strokeStyle = '#b4bccb';
  ctx.lineWidth = 1.2;
  for (const y of [-15, -30, -45]) {
    ctx.beginPath();
    ctx.moveTo(-53, y);
    ctx.lineTo(53, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.stroke(wall);

  const frame = new Path2D('M-43 0 V-28 C-43 -62 43 -62 43 -28 V0');
  ctx.strokeStyle = '#8a94a8';
  ctx.lineWidth = 4;
  ctx.stroke(frame);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  const roof = new Path2D('M0 -108 L64 -62 Q66 -55 58 -55 L-58 -55 Q-66 -55 -64 -62 Z');
  ctx.fillStyle = '#2f5fb3';
  ctx.fill(roof);
  ctx.save();
  ctx.clip(roof);
  ctx.strokeStyle = '#244a8f';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) {
    for (let x = -72 + (row % 2) * 8; x < 72; x += 16) {
      ctx.beginPath();
      ctx.arc(x, -67 - row * 12, 8, 0, Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.stroke(roof);

  // Letrero con un pescado
  ctx.fillStyle = '#f4f1ea';
  ctx.beginPath();
  ctx.arc(0, -76, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b82f6';
  ctx.fill(new Path2D('M-7 -76 Q-1 -82 4 -76.6 L7.5 -80 V-72 L4 -75.4 Q-1 -70 -7 -76Z'));
  ctx.restore();
}
