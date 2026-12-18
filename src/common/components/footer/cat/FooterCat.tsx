'use client';

import { useInView } from '@/common/hooks/useInView';
import { usePrefersReducedMotion } from '@/common/hooks/usePrefersReducedMotion';
import { useEffect, useRef } from 'react';
import { Cat } from './catBrain';
import { drawCat } from './drawCat';
import { drawHouseBack, drawHouseFront, HOUSE_HALF_WIDTH } from './drawHouse';
import { drawLetter, drawMailbox, SLOT } from './drawMail';
import { onLetter } from './events';
import { Mail } from './mail';
import { ABOVE, BELOW, ROPE_TOP, SIZE } from './stage';
import { Yarn, YARN_RADIUS } from './yarn';

/** El lienzo sobresale un poco para que la cola no se corte en los extremos. */
const BLEED = 16;

interface Scene {
  cat: Cat;
  yarn: Yarn;
  mail: Mail;
  time: number;
}

/** Centro de la casita, en el extremo derecho de la cuerda. */
function homeAt(width: number) {
  return width - HOUSE_HALF_WIDTH - 8;
}

/** Pie del buzón, frente a la casita. En pantallas angostas se acerca para dejar espacio al juego. */
function mailboxAt(width: number) {
  return homeAt(width) - 100 - Math.min(50, Math.max(0, (width - 550) / 10));
}

function createScene(width: number): Scene {
  return {
    cat: new Cat(width * 0.28, 1.1, 1),
    yarn: new Yarn(width * 0.28 + 110),
    mail: new Mail(),
    time: 0,
  };
}

/** Con el texto y los íconos a los lados se cuelga al centro; si están apilados, en la orilla. */
function ledgeAt(width: number): [number, number] {
  return width * SIZE >= 600 ? [width * 0.34, width * 0.57] : [102, 140];
}

/** Un lugar al azar donde cae la lana, siempre lejos de donde estaba. */
function landingSpot(from: number, width: number) {
  const [left, right] = [60, mailboxAt(width) - 66];
  const distance = (right - left) * (0.35 + Math.random() * 0.3);
  const options = [from - distance, from + distance].filter((x) => x >= left && x <= right);
  if (!options.length) return from < (left + right) / 2 ? right : left;
  return options[Math.floor(Math.random() * options.length)];
}

/** Hundimiento de la cuerda en `x` por el peso del gato. */
function ropeAt(x: number, { cat }: Scene) {
  return cat.sag * Math.exp(-(((x - cat.x) / 66) ** 2));
}

function drawYarn(ctx: CanvasRenderingContext2D, yarn: Yarn) {
  const { points, ball, angle } = yarn;
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y);
  for (let i = 1; i < points.length - 1; i++) {
    const next = points[i + 1];
    ctx.quadraticCurveTo(
      points[i].x,
      points[i].y,
      (points[i].x + next.x) / 2,
      (points[i].y + next.y) / 2
    );
  }
  ctx.stroke();

  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.arc(0, 0, YARN_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = '#a5cdff';
  ctx.lineWidth = 1;
  for (const [x, y, radius] of [
    [-9, -5, 8],
    [-9, -5, 11.5],
    [-9, -5, 15],
    [10, 7, 7],
    [10, 7, 10],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawScene(ctx: CanvasRenderingContext2D, width: number, scene: Scene) {
  ctx.clearRect(-BLEED, 0, width + BLEED * 2, ABOVE + BELOW);
  ctx.save();
  ctx.translate(0, ABOVE);

  ctx.strokeStyle = '#4b5160';
  ctx.lineWidth = 1.25 / SIZE;
  ctx.beginPath();
  for (let x = 0; x < width; x += 6) ctx.lineTo(x, ropeAt(x, scene));
  ctx.lineTo(width, ropeAt(width, scene));
  ctx.stroke();

  const home = homeAt(width);
  const atRope = (x: number, offset: number, draw: () => void) => {
    ctx.save();
    ctx.translate(offset, ropeAt(x, scene));
    draw();
    ctx.restore();
  };
  const paintCat = () => atRope(scene.cat.x, 0, () => drawCat(ctx, scene.cat, scene.time));

  const paintYarn = () => atRope(scene.yarn.ball.x, 0, () => drawYarn(ctx, scene.yarn));
  // Cuando la rescata, la lana va por delante del gato
  const yarnInFront = scene.yarn.hook !== null || scene.yarn.grip !== null;

  if (!yarnInFront) paintYarn();
  atRope(home, home, () => drawHouseBack(ctx));
  if (scene.cat.indoors) {
    // La pared del fondo tapa la cola
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -ABOVE, home + HOUSE_HALF_WIDTH - 10, ABOVE + BELOW);
    ctx.clip();
    paintCat();
    ctx.restore();
  }
  atRope(home, home, () => drawHouseFront(ctx));
  const mailbox = mailboxAt(width);
  atRope(mailbox, mailbox, () => drawMailbox(ctx, scene.mail.flag));
  if (!scene.cat.indoors) paintCat();
  if (yarnInFront) paintYarn();
  if (scene.mail.phase !== 'none')
    atRope(scene.mail.letter.x, 0, () => drawLetter(ctx, scene.mail));
  ctx.restore();
}

/** Un gato que vive en la línea del footer: juega con su lana, la rescata si se cae y duerme en su casita. */
export function FooterCat() {
  const stageRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const inView = useInView(stageRef);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const bubble = bubbleRef.current;
    const ctx = canvas?.getContext('2d');
    if (!stage || !bubble || !canvas || !ctx || !inView) return;

    let width = stage.clientWidth / SIZE;
    const scene = (sceneRef.current ??= createScene(width));

    const resize = new ResizeObserver(() => {
      width = stage.clientWidth / SIZE;
      const ratio = Math.min(window.devicePixelRatio, 2) * SIZE;
      canvas.width = Math.round((width + BLEED * 2) * ratio);
      canvas.height = Math.round((ABOVE + BELOW) * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, BLEED * ratio, 0);
      drawScene(ctx, width, scene);
    });
    resize.observe(stage);

    /** Anima al visitante a escribir, con un globito detrás del gato. */
    let silence: ReturnType<typeof setTimeout> | undefined;
    const announce = () => {
      clearTimeout(silence);
      const right = reducedMotion ? mailboxAt(width) - 20 : scene.cat.x - 50;
      const x = Math.max(0, right * SIZE - bubble.offsetWidth);
      bubble.style.transform = `translateX(${x}px)`;
      bubble.dataset.open = 'true';
      silence = setTimeout(() => {
        bubble.dataset.open = 'false';
      }, 2600);
    };
    const stopListening = onLetter(() => {
      if (reducedMotion) return announce();
      // Cae a media cuerda, para que el gato tenga que ir por ella y traerla
      const [from, to] = [110, mailboxAt(width) - 130];
      scene.mail.send(from + (to - from) * (0.5 + Math.random() * 0.35), -ABOVE - 10);
    });
    const cleanUp = () => {
      clearTimeout(silence);
      stopListening();
      resize.disconnect();
      bubble.dataset.open = 'false';
    };
    if (reducedMotion) return cleanUp;

    /** Qué hay bajo el puntero, en unidades de la escena. */
    const targetAt = (event: PointerEvent) => {
      const { cat, yarn } = scene;
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / SIZE;
      const y = (event.clientY - rect.bottom) / SIZE;
      const onBall = Math.hypot(x - yarn.ball.x, y - yarn.ball.y) < 24;
      const onCat = !cat.hanging && Math.abs(cat.x - x) < 46 && Math.abs(y + 32) < 46;
      // El hilo es muy fino: basta con hacer clic cerca
      if (onBall || (!onCat && yarn.isNear({ x, y }, 20))) return 'yarn';
      return onCat ? 'cat' : null;
    };
    const onMove = (event: PointerEvent) => {
      stage.style.cursor = targetAt(event) ? 'pointer' : '';
    };
    const onPress = (event: PointerEvent) => {
      // La lana puede colgar sobre los enlaces del footer: ellos tienen prioridad
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      const target = targetAt(event);
      if (target === 'cat') scene.cat.pet();
      if (target === 'yarn') scene.yarn.hopTo(landingSpot(scene.yarn.ball.x, width));
    };
    stage.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onPress);
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      // El primer cuadro puede traer una marca de tiempo anterior a `last`
      const delta = Math.min(Math.max(now - last, 0) / 1000, 0.04);
      last = now;
      const { cat, yarn, mail } = scene;
      const home = homeAt(width);

      scene.time += delta;
      const mailbox = mailboxAt(width);
      yarn.update(delta, mailbox - 16);
      cat.update(delta, { width, yarn, home, mail, mailbox, ledge: ledgeAt(width) });
      if (mail.update(delta, { x: mailbox + SLOT.x, y: SLOT.y })) {
        cat.heart = 1;
        announce();
      }
      drawScene(ctx, width, scene);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      cleanUp();
      stage.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onPress);
    };
  }, [inView, reducedMotion]);

  return (
    <div ref={stageRef} className="relative w-full" style={{ height: ROPE_TOP }} aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute top-0 z-10"
        style={{
          left: -BLEED * SIZE,
          width: `calc(100% + ${BLEED * 2 * SIZE}px)`,
          height: (ABOVE + BELOW) * SIZE,
        }}
      />
      <div
        ref={bubbleRef}
        data-open="false"
        className="border-line bg-surface before:border-line before:bg-surface pointer-events-none absolute left-0 z-20 rounded-lg border px-3 py-1.5 text-sm font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-200 before:absolute before:-right-[5px] before:bottom-2 before:size-2 before:rotate-45 before:border-t before:border-r data-[open=true]:opacity-100"
        style={{ bottom: 34 }}
      >
        ¡Anímate, escríbele!
      </div>
    </div>
  );
}
