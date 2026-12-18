import type { Mail } from './mail';
import {
  BAT_CONTACT,
  batPose,
  blendPose,
  crouchPose,
  deliverPose,
  groomPose,
  hangPose,
  loafPose,
  mixPoses,
  noticePose,
  peekPose,
  type Pose,
  pullPose,
  purrPose,
  reachPose,
  RUN,
  runPose,
  sitPose,
  stalkPose,
  stretchPose,
  WALK,
  walkPose,
  yawnPose,
} from './poses';
import {
  type Action,
  chooseRoutine,
  DROP_CHANCE,
  ENERGY,
  MAX_PUSHES,
  type Mood,
  type Place,
  PUSH_AGAIN,
  RESTED,
  type RoutineName,
  ROUTINES,
  type Step,
  TIRED,
} from './routines';
import { type Yarn, YARN_RADIUS } from './yarn';

export interface World {
  width: number;
  yarn: Yarn;
  /** Centro de la casita. */
  home: number;
  mail: Mail;
  /** Pie del buzón. */
  mailbox: number;
  /** Tramo de la cuerda donde puede colgarse sin tapar el contenido del footer. */
  ledge: [from: number, to: number];
}

const SPEED = { stalk: 34, walk: 48, follow: 74, carry: 130, run: 200 };
const ACCELERATION = { walk: 110, run: 460 };
/** Margen para que el cuerpo no se salga de la cuerda. */
const EDGE = 60;
/** Distancia a la lana desde la que la empuja con la pata. */
const ARM = 40;
/** Distancia al hilo enganchado desde la que se cuelga. */
const HOOK_ARM = 41;
/** Distancia a la carta para recogerla con la boca, y al buzón para depositarla. */
const LETTER_ARM = 36;
const MAILBOX_ARM = 44;
/** Segundos entre un intento y otro de agarrar la lana colgada. */
const SWIPE = 0.9;
/** A esta distancia del centro de la casita el gato ya no la toca. */
const DOORSTEP = 116;

const HANGING: Action[] = ['peek', 'hang', 'reach', 'pull'];
const RESCUING: Action[] = ['notice', 'walk', 'peek', 'hang', 'reach'];
/** Si le hacen clic ahora solo suelta el corazón: está a mitad de algo. */
const BUSY: Action[] = ['catch', 'proud'];
const WATCHING: Action[] = ['sit', 'notice', 'hang'];

/** Rapidez con la que adopta la postura de cada acción. */
const RATES: Partial<Record<Action, number>> = { bat: 20, reach: 14, hang: 7, pull: 7 };

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

export class Cat {
  /** Hacia dónde mira, de -1 a 1; pasa por el medio al girar. */
  turn: number;
  facing: 1 | -1;
  heart = 0;
  /** Va por dentro de la casita: se dibuja detrás de la fachada. */
  indoors = false;
  /** Cuánto hunde la cuerda, en píxeles. */
  sag: number;
  state: Action = 'sit';
  pose: Pose;

  private mood: Mood = { energy: 0.7, playfulness: 1, previous: null };
  private routine: RoutineName = 'rest';
  private plan: Step[] = [];
  private pushes = 0;
  private swipes = 0;

  /** Dónde está la lana, vista desde el gato. */
  private ballAt: [number, number] = [36, 0];

  private time = 0;
  private limit = 1.4;
  private target = 0;
  private velocity = 0;
  private phase = 0;
  private sagVelocity = 0;
  private touched = false;

  constructor(
    public x: number,
    public readonly scale: number,
    facing: 1 | -1
  ) {
    this.facing = facing;
    this.turn = facing;
    this.pose = this.targetPose();
    this.sag = this.weight();
  }

  get hanging() {
    return HANGING.includes(this.state);
  }

  /** Un clic: si está despierto y en el suelo, se sienta a ronronear. */
  pet() {
    this.heart = 1;
    if (this.hanging || this.indoors || this.routine === 'mail' || BUSY.includes(this.state))
      return;
    this.plan = [{ action: 'sit', seconds: [0.8, 1.6] }];
    this.start({ action: 'purr', seconds: [1.6, 2] });
  }

  update(delta: number, world: World) {
    this.time += delta;
    this.heart = Math.max(0, this.heart - delta * 0.8);
    this.feel(delta);

    if (world.mail.announced) this.reactToLetter(world);
    if (world.yarn.hopped) this.reactToHop(world);
    this.checkRescue(world);
    this.act(delta, world);

    // A la casita solo se entra para dormir; el resto del tiempo es una pared
    const doorstep = world.home - DOORSTEP;
    const goingHome = this.state === 'walk' && this.target === world.home;
    if (this.x <= doorstep) this.indoors = goingHome;
    this.x = clamp(this.x, EDGE, this.indoors ? world.home : doorstep);

    this.animate(delta, world);
    this.ballAt = this.toLocal(world.yarn.ball);
  }

  // ── Ánimo y decisiones ────────────────────────────────────────────────

  private feel(delta: number) {
    const { mood } = this;
    mood.energy = clamp(mood.energy + (ENERGY[this.state] ?? 0) * delta, 0, 1);
    mood.playfulness = clamp(mood.playfulness + delta * 0.022, 0, 1);
  }

  private begin(routine: RoutineName, world: World) {
    this.routine = routine;
    this.plan = [...ROUTINES[routine]];
    this.pushes = 0;
    this.next(world);
  }

  /** Pasa al siguiente paso; si la rutina terminó, elige otra. */
  private next(world: World) {
    const step = this.plan.shift();
    if (step) return this.start(step, world);

    const { mood, routine } = this;
    mood.previous = routine;
    if (routine === 'play' || routine === 'search') mood.playfulness *= 0.2;
    this.begin(world.yarn.hook !== null ? 'rescue' : chooseRoutine(mood), world);
  }

  private start(step: Step, world?: World) {
    this.state = step.action;
    this.time = 0;
    this.touched = false;
    this.swipes = 0;
    this.limit = step.seconds ? random(...step.seconds) : 14;
    if (step.to && world) {
      this.target = this.locate(step.to, world);
    }
  }

  private locate(place: Place, { home, yarn, mailbox }: World) {
    switch (place) {
      case 'home':
        return home;
      case 'outside':
        // Pasa el buzón, para no quedarse tapándolo
        return mailbox - 50;
      case 'yarn': {
        const hook = yarn.hook ?? this.x;
        return hook - (Math.sign(hook - this.x) || this.facing) * HOOK_ARM;
      }
      default: {
        // Un paseo corto no tiene gracia: busca un punto lejos de donde está
        const [from, to] = [EDGE, mailbox - 50];
        const spot = random(from, to);
        return Math.abs(spot - this.x) > 90 ? spot : this.x > (from + to) / 2 ? from : to;
      }
    }
  }

  /** Alguien hizo saltar la lana: deja lo que hacía y va a buscarla. */
  private reactToHop(world: World) {
    world.yarn.hopped = false;
    // Con una carta en la boca, primero la entrega
    if (this.routine !== 'mail') this.drop('search', world);
  }

  private reactToLetter(world: World) {
    world.mail.announced = false;
    world.yarn.grip = null;
    this.drop('mail', world);
  }

  /** Deja lo que estaba haciendo y empieza otra rutina. */
  private drop(routine: RoutineName, world: World) {
    const { state } = this;
    this.routine = routine;
    this.plan = [...ROUTINES[routine]];
    // Nadie pasa de dormir o colgar a correr sin transición
    if (state === 'nap') this.plan.unshift({ action: 'wake', seconds: [0.45, 0.6] });
    if (state === 'hang' || state === 'reach')
      this.plan.unshift({ action: 'pull', seconds: [0.6, 0.6] });
    if (state !== 'pull') this.next(world);
  }

  /** Si la lana ya no cuelga, no hay nada que rescatar. */
  private checkRescue(world: World) {
    const { yarn } = world;
    if (this.routine !== 'rescue' || yarn.hook !== null || yarn.grip) return;
    if (!RESCUING.includes(this.state)) return;
    this.plan =
      this.hanging && this.state !== 'peek' ? [{ action: 'pull', seconds: [0.6, 0.6] }] : [];
    this.next(world);
  }

  // ── Acciones ──────────────────────────────────────────────────────────

  private act(delta: number, world: World) {
    const { yarn, mail } = world;
    const { ball } = yarn;
    const distance = Math.abs(ball.x - this.x);
    const done = this.time > this.limit;

    switch (this.state) {
      case 'walk': {
        // Camina hasta llegar, sin límite de tiempo: si no, se dormiría a mitad de camino
        const far = Math.abs(this.target - this.x) > 220;
        const speed = far ? SPEED.follow : SPEED.walk;
        if (this.travel(this.target, speed, ACCELERATION.walk, delta)) this.next(world);
        return;
      }

      case 'fetch': {
        const { x } = mail.letter;
        const side = Math.sign(x - this.x) || this.facing;
        const there = this.travel(x - side * LETTER_ARM, SPEED.run, ACCELERATION.run, delta);
        const close = Math.abs(x - this.x) < LETTER_ARM + 6 && Math.abs(this.velocity) < 30;
        if (mail.phase === 'waiting' && (there || close)) this.next(world);
        return;
      }

      case 'carry':
        mail.carryTo(this.mouth(), delta);
        if (this.travel(world.mailbox - MAILBOX_ARM, SPEED.carry, ACCELERATION.walk, delta))
          this.next(world);
        return;

      case 'stalk':
      case 'follow':
      case 'run': {
        const ready = distance < ARM + 4 && this.faces(ball.x) && Math.abs(yarn.speed) < 25;
        if (ready || done) return this.next(world);
        const side = Math.sign(ball.x - this.x) || this.facing;
        this.travel(
          clamp(ball.x - side * ARM, EDGE, world.home - DOORSTEP),
          SPEED[this.state],
          this.state === 'run' ? ACCELERATION.run : ACCELERATION.walk,
          delta
        );
        return;
      }
    }

    // El resto de acciones ocurre en el sitio: frena y espera
    this.velocity *= Math.exp(-9 * delta);
    this.x += this.velocity * delta;

    switch (this.state) {
      case 'pick':
        this.face(mail.letter.x);
        if (this.time > 0.22) mail.pickUp();
        if (mail.phase === 'carried') mail.carryTo(this.mouth(), delta);
        break;
      case 'deliver':
        this.face(world.mailbox);
        if (mail.phase === 'carried') mail.carryTo(this.mouth(), delta);
        if (this.time > 0.35) mail.post();
        break;
      case 'notice':
        this.face(this.routine === 'mail' ? mail.letter.x : ball.x);
        break;
      case 'bat':
        if (!this.touched) this.face(ball.x);
        if (!this.touched && this.time > BAT_CONTACT) this.push(world);
        break;
      case 'peek':
        if (yarn.hook !== null) this.face(yarn.hook);
        break;
      case 'reach':
        this.swipeAt(yarn);
        break;
      case 'pull':
      case 'proud':
        if (yarn.grip) yarn.grip = this.mouth();
        break;
      case 'catch':
        if (yarn.grip || distance < ARM + 14) yarn.grip = this.paws();
        break;
      case 'settle':
        // Da una vuelta sobre el cojín antes de echarse
        this.facing = this.time > 0.5 && this.time < 1 ? 1 : -1;
        break;
      case 'nap':
        if (this.mood.energy >= RESTED) return this.next(world);
        break;
    }
    if (!done) return;

    switch (this.state) {
      case 'catch':
        yarn.grip = null;
        break;
      case 'bat':
        if (yarn.hook !== null) return this.begin('rescue', world);
        if (this.pushes < MAX_PUSHES && this.mood.energy > TIRED * 0.6)
          this.plan.unshift(...PUSH_AGAIN);
        break;
      case 'pull':
        this.sagVelocity -= 60;
        yarn.hook = null;
        break;
      case 'proud':
        // La suelta frente a él
        yarn.grip = null;
        break;
    }
    this.next(world);
  }

  private push({ yarn, ledge }: World) {
    this.touched = true;
    const { ball } = yarn;
    if (Math.abs(ball.x - this.x) > ARM + 14) return;
    this.pushes++;

    const spot = yarn.hookSpot;
    const overLedge = spot > ledge[0] && spot < ledge[1];
    if (this.pushes > 1 && overLedge && Math.random() < DROP_CHANCE) {
      yarn.fall(this.facing * 70);
      return;
    }
    // Lejos del centro la trae de vuelta: empujándola, o jalándola hacia atrás
    const center = (ledge[0] + ledge[1]) / 2;
    const ahead = overLedge || (center - ball.x) * this.facing > 0;
    yarn.kick(this.facing * (ahead ? random(110, 190) : -random(190, 260)), 0);
  }

  /** Intenta agarrar la lana colgada: la roza dos veces y a la tercera la atrapa. */
  private swipeAt(yarn: Yarn) {
    if (this.time < SWIPE * (this.swipes + 0.5)) return;
    this.swipes++;
    if (this.swipes < 3) yarn.kick(this.facing * 55, 0);
    else if (yarn.hook !== null) yarn.grip = { x: yarn.ball.x, y: yarn.ball.y };
  }

  /** Entre las patas delanteras, sin atravesar la cuerda. */
  private paws() {
    const [x, y] = this.pose.frontNear;
    return {
      x: this.x + this.facing * (x + 4) * this.scale,
      y: Math.min((y - 4) * this.scale, -YARN_RADIUS),
    };
  }

  private mouth() {
    const [x, y] = this.pose.head;
    return {
      x: this.x + this.facing * (x + 11) * this.scale,
      y: (y + 11) * this.scale,
    };
  }

  // ── Movimiento ────────────────────────────────────────────────────────

  private faces(x: number) {
    return Math.abs(x - this.x) < 8 || Math.sign(x - this.x) === this.facing;
  }

  private face(x: number) {
    if (!this.faces(x)) this.facing = x > this.x ? 1 : -1;
  }

  /** Camina o corre hacia `x` con inercia. Devuelve `true` al llegar. */
  private travel(x: number, maxSpeed: number, acceleration: number, delta: number) {
    const distance = x - this.x;
    if (Math.abs(distance) < 3 && Math.abs(this.velocity) < 20) return true;

    let goal = 0;
    if (!this.faces(x)) {
      // Para cambiar de dirección primero frena y recién gira
      if (Math.abs(this.velocity) < 14) this.face(x);
    } else if (this.time > 0.25 && Math.abs(this.turn - this.facing) < 0.5) {
      // Los primeros instantes son para ponerse de pie; al final desacelera
      goal =
        Math.sign(distance) * Math.min(maxSpeed, Math.sqrt(2 * acceleration * Math.abs(distance)));
    }
    const braking = Math.abs(goal) < Math.abs(this.velocity) ? 1.8 : 1;
    const change = acceleration * braking * delta;
    this.velocity += clamp(goal - this.velocity, -change, change);
    this.x += this.velocity * delta;
    return false;
  }

  // ── Animación ─────────────────────────────────────────────────────────

  private weight() {
    return this.state === 'hang' || this.state === 'reach' ? 14 : 4.5;
  }

  private animate(delta: number, { yarn }: World) {
    const speed = Math.abs(this.velocity);
    const running = smooth(75, 135, speed);
    const gait = running > 0.5 ? RUN : WALK;
    this.phase += (speed * delta * gait.duty) / (gait.stride * this.strideScale() * this.scale);

    const rate = speed > 14 ? 26 : (RATES[this.state] ?? 9);
    blendPose(this.pose, this.targetPose(), 1 - Math.exp(-rate * delta));
    this.turn += (this.facing - this.turn) * (1 - Math.exp(-12 * delta));
    if (WATCHING.includes(this.state)) this.lookAt(yarn, delta);

    // La cuerda responde como un resorte al peso del gato
    const force = (this.weight() - this.sag) * 260 - this.sagVelocity * 9;
    this.sagVelocity += force * delta;
    this.sag += this.sagVelocity * delta;
  }

  /** Pasos cortos al arrancar y al frenar, para que las patas no patinen. */
  private strideScale() {
    return clamp(Math.abs(this.velocity) / SPEED.walk, 0.4, 1);
  }

  private lookAt({ ball }: Yarn, delta: number) {
    const dx = Math.max(20, (ball.x - this.x) * this.facing);
    const dy = ball.y - this.pose.head[1] * this.scale;
    const angle = clamp(Math.atan2(dy, dx), -0.5, 0.4);
    this.pose.headAngle += angle * Math.min(1, delta * 7);
  }

  private movingPose(): Pose {
    const speed = Math.abs(this.velocity);
    const stride = speed < 4 ? 0 : this.strideScale();
    const walk =
      this.state === 'stalk' ? stalkPose(this.phase, stride) : walkPose(this.phase, stride);
    const running = smooth(75, 135, speed);
    return running > 0 ? mixPoses(walk, runPose(this.phase), running) : walk;
  }

  /** Posición respecto al cuerpo, en las unidades de las poses. */
  private toLocal({ x, y }: { x: number; y: number }): [number, number] {
    return [((x - this.x) * this.facing) / this.scale, y / this.scale];
  }

  private targetPose(): Pose {
    const { state, time } = this;
    // Si todavía va frenando, termina los pasos antes de cambiar de postura
    if (Math.abs(this.velocity) > 16 && (state === 'sit' || state === 'notice'))
      return this.movingPose();

    switch (state) {
      case 'walk':
      case 'stalk':
      case 'follow':
      case 'run':
      case 'fetch':
      case 'carry':
        return this.movingPose();
      case 'pick':
        return { ...crouchPose(0), head: [25, -13], headAngle: 0.3, sway: 0.4 };
      case 'deliver':
        return deliverPose(time);
      case 'settle':
        return time < 1.1 ? walkPose(time * 2, 0.35) : loafPose(time);
      case 'notice':
        return noticePose(time);
      case 'groom':
        return groomPose(time);
      case 'yawn':
        return yawnPose(time, this.limit);
      case 'purr':
        return purrPose(time);
      case 'nap':
        return loafPose(time);
      case 'wake':
        return { ...loafPose(time), eyes: 0.4, headAngle: -0.05 };
      case 'catch':
        return { ...crouchPose(0), head: [25, -21], headAngle: 0.22, sway: 0.8 };
      case 'bat':
        return batPose(time, clamp(this.ballAt[0], 24, 36));
      case 'peek':
        return peekPose();
      case 'hang':
        return hangPose(time);
      case 'reach':
        return reachPose(time, this.ballAt, Math.abs(Math.sin((Math.PI * time) / SWIPE)));
      case 'pull':
        return pullPose();
      case 'stretch':
        return stretchPose();
      default:
        return sitPose(time);
    }
  }
}
