'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { type Group, MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import { Coast, STOP_LINE_X, STREET, TRAFFIC_LIGHT_X } from './Coast';
import { Dog } from './Dog';
import { Garua } from './Garua';
import type { Ambience } from './limaTime';
import { Sea } from './Sea';
import { type Ride, SportsCar } from './SportsCar';
import { Stars } from './Stars';
import { STOP_GAP } from './stops';
import { signalAt, TrafficLight } from './TrafficLight';

const FOV = 30;
const VISIBLE_HEIGHT = 5.6;
/** Altura a la que mira la cámara: más baja sube la calle en el encuadre. */
const LOOK_Y = 0.9;
/** Cámara baja: deja ver el horizonte del mar en la parte de arriba. */
const VIEW = { azimuth: 0.18, elevation: 0.13 };
const MAX_SPEED = 7;
const ENTRY_X = -9;
/** Distancia del centro del auto a su parachoques delantero. */
const FRONT = 1.25;

interface DriverProps {
  target: number;
  /** Recibe dónde dibujar el globo de diálogo, en píxeles del lienzo. */
  onBubble: (x: number, y: number) => void;
  onArrive: (index: number | null) => void;
  onReady: () => void;
  onRev: () => void;
  onWait: (waiting: boolean) => void;
  lights: boolean;
}

/** Maneja el auto hasta el mirador elegido, frena de golpe y mueve la cámara con él. */
function Driver({ target, onBubble, onArrive, onReady, onRev, onWait, lights }: DriverProps) {
  const car = useRef<Group>(null);
  const motion = useRef<Ride>({
    x: ENTRY_X,
    speed: 0,
    pitch: 0,
    goal: target,
    stopped: false,
    time: 0,
  });
  const goal = useRef(target);
  const ride = useRef({
    x: ENTRY_X,
    speed: 0,
    pitch: 0,
    frames: 0,
    arrived: -1,
    waiting: false,
    focus: ENTRY_X + 3,
  });
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const projected = useRef(new Vector3());

  useEffect(() => {
    goal.current = target;
  }, [target]);

  useFrame((_, rawDelta) => {
    const state = ride.current;
    if (state.frames < 3 && ++state.frames === 3) onReady();
    if (!car.current) return;
    const delta = Math.min(rawDelta, 0.1);
    motion.current.time += delta;

    // Acelera hacia el mirador y frena al final, como piloto de carreras
    const stopX = goal.current * STOP_GAP;
    // Si va hacia adelante y el semáforo no está en verde, frena en la línea de pare
    const front = state.x + FRONT;
    const crossing = front < STOP_LINE_X - 0.05 && stopX + FRONT > STOP_LINE_X;
    const signal = signalAt(motion.current.time);
    const mustStop =
      crossing && (signal === 'rojo' || (signal === 'ambar' && STOP_LINE_X - front > 1.2));
    const waiting = mustStop && STOP_LINE_X - front < 0.6;
    if (waiting !== state.waiting) {
      state.waiting = waiting;
      onWait(waiting);
    }
    const gap = (mustStop ? STOP_LINE_X - 0.1 - FRONT : stopX) - state.x;
    const wanted = MathUtils.clamp(gap * 1.6, -MAX_SPEED, MAX_SPEED);
    const previous = state.speed;
    state.speed = MathUtils.damp(state.speed, Math.abs(gap) < 0.02 ? 0 : wanted, 2.5, delta);
    state.x += state.speed * delta;
    const braking = (previous - state.speed) / Math.max(delta, 0.001);
    state.pitch = MathUtils.damp(
      state.pitch,
      MathUtils.clamp(braking * 0.012, -0.06, 0.08),
      6,
      delta
    );

    car.current.position.x = state.x;
    motion.current.x = state.x;
    motion.current.speed = state.speed;
    motion.current.pitch = state.pitch;
    motion.current.goal = goal.current;

    const stopped = !mustStop && Math.abs(gap) < 0.05 && Math.abs(state.speed) < 0.05;
    motion.current.stopped = stopped;
    if (stopped && state.arrived !== goal.current) {
      state.arrived = goal.current;
      onArrive(goal.current);
    } else if (!stopped && state.arrived !== -1) {
      state.arrived = -1;
      onArrive(null);
    }

    // Cámara: sigue al auto sin salirse de la pista
    const visibleWidth = VISIBLE_HEIGHT * (size.width / size.height);
    const focusX = MathUtils.clamp(
      state.x + 0.8,
      STREET.start + visibleWidth / 2,
      STREET.end - visibleWidth / 2
    );
    state.focus = MathUtils.damp(state.focus, focusX, 3, delta);
    const distance = VISIBLE_HEIGHT / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
    camera.position.set(
      state.focus + Math.sin(VIEW.azimuth) * Math.cos(VIEW.elevation) * distance,
      LOOK_Y + Math.sin(VIEW.elevation) * distance,
      Math.cos(VIEW.azimuth) * Math.cos(VIEW.elevation) * distance
    );
    camera.lookAt(state.focus, LOOK_Y, 0);

    // Globo de diálogo: sobre la cabeza del gato, en píxeles de la pantalla
    projected.current.set(state.x - 0.1, 1.4, 0.25).project(camera);
    onBubble(
      ((projected.current.x + 1) / 2) * size.width,
      ((1 - projected.current.y) / 2) * size.height
    );
  });

  return (
    <>
      <group ref={car} position-x={ENTRY_X}>
        <SportsCar ride={motion} lights={lights} onRev={onRev} />
      </group>
      <Dog ride={motion} />
      <TrafficLight x={TRAFFIC_LIGHT_X} ride={motion} />
    </>
  );
}

interface CoastSceneProps {
  target: number;
  active: boolean;
  onBubble: (x: number, y: number) => void;
  onPick: (index: number) => void;
  onArrive: (index: number | null) => void;
  onReady: () => void;
  onFail: () => void;
  onRev: () => void;
  onWait: (waiting: boolean) => void;
  ambience: Ambience;
}

export default function CoastScene({
  target,
  active,
  onBubble,
  onPick,
  onArrive,
  onReady,
  onFail,
  onRev,
  onWait,
  ambience,
}: CoastSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.5, far: 200 }}
      style={{ touchAction: 'pan-y' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', onFail, { once: true });
      }}
    >
      <hemisphereLight
        args={[ambience.hemisphere.sky, ambience.hemisphere.ground, ambience.hemisphere.intensity]}
      />
      <directionalLight
        position={ambience.sun.position}
        color={ambience.sun.color}
        intensity={ambience.sun.intensity}
        castShadow
        shadow-mapSize={[2048, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={40}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      {ambience.stars && <Stars />}
      <fog attach="fog" args={[ambience.sky[2], 30, 150]} />
      <Coast current={target} onPick={onPick} ambience={ambience} />
      <Sea ambience={ambience} />
      <Driver
        target={target}
        onBubble={onBubble}
        onArrive={onArrive}
        onReady={onReady}
        onRev={onRev}
        onWait={onWait}
        lights={ambience.lamps}
      />
      {ambience.garua && <Garua />}
    </Canvas>
  );
}
