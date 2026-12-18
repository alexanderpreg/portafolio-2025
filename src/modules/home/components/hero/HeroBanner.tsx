'use client';

import { useInView } from '@/common/hooks/useInView';
import { usePrefersReducedMotion } from '@/common/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ambienceAt, formatLimaTime, limaHour } from './costa/limaTime';
import { stops } from './costa/stops';
import { SceneBoundary } from './SceneBoundary';

// Three.js viaja en su propio chunk y solo se pide en el navegador
const CoastScene = dynamic(() => import('./costa/CoastScene'), { ssr: false });

function supportsWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/** Rugido de motor: un tono grave que sube y baja, hecho con el navegador, sin archivos de audio. */
function playEngine() {
  const AudioContext = window.AudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();
  const now = audio.currentTime;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
  gain.gain.setValueAtTime(0.08, now + 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  filter.connect(gain).connect(audio.destination);
  [1, 1.5].forEach((ratio) => {
    const tone = audio.createOscillator();
    tone.type = 'sawtooth';
    tone.frequency.setValueAtTime(70 * ratio, now);
    tone.frequency.exponentialRampToValueAtTime(190 * ratio, now + 0.45);
    tone.frequency.exponentialRampToValueAtTime(95 * ratio, now + 1.05);
    tone.connect(filter);
    tone.start(now);
    tone.stop(now + 1.1);
  });
  window.setTimeout(() => audio.close(), 1400);
}

const ARROWS = [
  { step: -1, label: 'Mirador anterior', icon: ChevronLeft },
  { step: 1, label: 'Mirador siguiente', icon: ChevronRight },
] as const;

/**
 * Portada: un gato maneja un deportivo por la Costa Verde y cada mirador es una sección del inicio.
 * Muestra primero una imagen de la escena y la reemplaza por la versión 3D cuando está lista.
 * Sin WebGL o con movimiento reducido, la imagen se queda.
 */
export function HeroBanner() {
  const bannerRef = useRef<HTMLElement>(null);
  const inView = useInView(bannerRef);
  const reducedMotion = usePrefersReducedMotion();

  const [canRender, setCanRender] = useState(false);
  const [ready, setReady] = useState(false);
  const [stop, setStop] = useState(0);
  const [atStop, setAtStop] = useState<number | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [revving, setRevving] = useState(false);
  const [waiting, setWaiting] = useState(false);
  // Hora de Lima: se lee en el navegador (no en el build) y se actualiza cada minuto.
  // ?hora=14 deja ver la escena a otra hora.
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    const forced = Number.parseFloat(new URLSearchParams(window.location.search).get('hora') ?? '');
    const read = () => setHour(Number.isFinite(forced) ? forced % 24 : limaHour(new Date()));
    const first = window.setTimeout(read, 0);
    const timer = window.setInterval(read, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  const ambience = useMemo(() => (hour === null ? null : ambienceAt(hour, new Date())), [hour]);
  const revTimer = useRef<number>(undefined);

  const rev = useCallback(() => {
    playEngine();
    setRevving(true);
    window.clearTimeout(revTimer.current);
    revTimer.current = window.setTimeout(() => setRevving(false), 1400);
  }, []);
  useEffect(() => () => window.clearTimeout(revTimer.current), []);

  useEffect(() => {
    if (reducedMotion) return;
    // Espera a que el contenido principal ya esté pintado
    const timer = window.setTimeout(() => setCanRender(supportsWebGL()), 200);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => {
    setCanRender(false);
    setReady(false);
  }, []);
  // El globo del gato sigue al auto, sin salirse de los bordes de la portada
  const moveBubble = useCallback((x: number, y: number) => {
    const element = bubble.current;
    if (!element?.parentElement) return;
    const half = element.offsetWidth / 2;
    const left = Math.min(Math.max(x, half + 8), element.parentElement.clientWidth - half - 8);
    element.style.transform = `translate(${left}px, ${y}px) translate(-50%, -100%)`;
  }, []);

  const showScene = canRender && !reducedMotion && ambience !== null;
  const sceneActive = showScene && ready;
  const here = atStop === null ? null : stops[atStop];

  return (
    // Portada de ancho completo, como la de un perfil de LinkedIn
    <section
      ref={bannerRef}
      aria-label="Un gato maneja por la Costa Verde: cada mirador es una sección del portafolio"
      className="hero-cover relative h-[300px] w-full overflow-hidden sm:h-[440px]"
      style={
        sceneActive && ambience
          ? {
              // Cielo detrás del mar; el horizonte queda en la parte de arriba
              background: `linear-gradient(180deg, ${ambience.sky[0]} 0%, ${ambience.sky[1]} 18%, ${ambience.sky[2]} 38%)`,
            }
          : undefined
      }
    >
      <div className="absolute inset-0">
        <Image
          src="/hero-costa.webp"
          alt="Ilustración de la Costa Verde de Lima al atardecer: un gato naranja con lentes de sol maneja un deportivo rojo junto al mar"
          fill
          priority
          sizes="100vw"
          className={cn('object-cover transition-opacity duration-500', sceneActive && 'opacity-0')}
        />
        {showScene && ambience && (
          <SceneBoundary onError={handleFail}>
            <div
              data-scene
              aria-hidden="true"
              className={cn(
                'absolute inset-0 transition-opacity duration-500',
                !sceneActive && 'opacity-0'
              )}
            >
              <CoastScene
                target={stop}
                active={inView}
                onBubble={moveBubble}
                onPick={setStop}
                onArrive={setAtStop}
                onReady={handleReady}
                onFail={handleFail}
                onRev={rev}
                onWait={setWaiting}
                ambience={ambience}
              />
            </div>
          </SceneBoundary>
        )}
      </div>

      {/* Reloj de Lima: la escena va con la hora real */}
      {sceneActive && hour !== null && (
        <p className="absolute top-3 right-3 z-20 rounded-full bg-gray-950/60 px-3 py-1 text-xs font-medium text-gray-200 backdrop-blur sm:top-4 sm:right-4">
          Lima · {formatLimaTime(hour)}
        </p>
      )}

      {/* Globo del gato piloto */}
      {sceneActive && (
        <div ref={bubble} className="pointer-events-none absolute top-0 left-0 z-20">
          <div className="pointer-events-auto relative mb-2 max-w-[18rem] rounded-xl bg-white px-3 py-1.5 text-center text-sm font-bold text-gray-900 shadow-lg sm:max-w-none sm:whitespace-nowrap">
            {revving ? (
              '¡Brrrum!'
            ) : waiting ? (
              '¡Rojo! Ni modo, a esperar…'
            ) : here ? (
              <>
                Mirador {here.name}{' '}
                <a href={`#${here.section}`} className="text-blue-600 underline">
                  Ver sección ↓
                </a>
              </>
            ) : (
              '¡Arrancamos!'
            )}
            <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-white" />
          </div>
        </div>
      )}

      {/* z-20: por encima del bloque de la foto, que se monta sobre la portada */}
      <div className="absolute inset-x-0 bottom-3 z-20 mx-auto flex max-w-[740px] justify-end gap-2 px-4 2xl:px-0">
        {sceneActive && (
          <>
            <span className="mr-1 hidden self-center text-xs text-gray-400 md:block">
              Toca un mirador, o el auto para acelerar
            </span>
            {ARROWS.map(({ step, label, icon: Icon }) => (
              <button
                key={step}
                type="button"
                aria-label={label}
                disabled={!stops[stop + step]}
                onClick={() => setStop(stop + step)}
                className="border-line hover:border-brand/50 grid size-8 cursor-pointer place-items-center rounded-lg border bg-gray-950/70 text-gray-300 backdrop-blur transition-colors disabled:cursor-default disabled:opacity-40 sm:size-9"
              >
                <Icon className="size-4" aria-hidden="true" />
              </button>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
