/** Momentos del día en Lima: cada uno cambia el cielo, las luces y la gente de la escena. */
export type DayPhase = 'amanecer' | 'dia' | 'atardecer' | 'noche';

export interface Ambience {
  phase: DayPhase;
  /** Cielo de la portada, de arriba hacia abajo. */
  sky: [string, string, string];
  hemisphere: { sky: string; ground: string; intensity: number };
  sun: { color: string; intensity: number; position: [number, number, number] };
  /** Faroles y estrellas encendidos. */
  lamps: boolean;
  stars: boolean;
  /** Qué parte de las ventanas tiene luz, de 0 a 1. */
  windows: number;
  /** Garúa: en Lima cae de mayo a octubre. */
  garua: boolean;
  /** Color del mar. */
  sea: string;
  /** Sol o luna sobre el horizonte del mar. */
  disc: { color: string; height: number } | null;
  /** Surfistas y parapentes, solo con luz. */
  daylife: boolean;
}

/** Hora de Lima (UTC−5, sin horario de verano) con decimales: 13.5 es la 1:30 p. m. */
export function limaHour(date: Date) {
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() - 5 * 60;
  return (((minutes % 1440) + 1440) % 1440) / 60;
}

/** Mes de Lima, de 1 a 12. */
function limaMonth(date: Date) {
  return new Date(date.getTime() - 5 * 3600 * 1000).getUTCMonth() + 1;
}

export function ambienceAt(hour: number, date: Date): Ambience {
  const month = limaMonth(date);
  const winter = month >= 5 && month <= 10;

  if (hour >= 5.5 && hour < 7)
    return {
      phase: 'amanecer',
      sky: ['#3c4a7a', '#8f7fa8', '#f3b98a'],
      hemisphere: { sky: '#d6ccff', ground: '#3a2a40', intensity: 1.2 },
      sun: { color: '#ffcf9a', intensity: 1.3, position: [10, 3, 5] },
      lamps: true,
      stars: false,
      windows: 0.25,
      garua: winter,
      sea: '#55638f',
      disc: null,
      daylife: true,
    };
  if (hour >= 7 && hour < 17.5)
    return {
      phase: 'dia',
      // Verano con sol; invierno con el cielo gris "panza de burro"
      sky: winter ? ['#8f9ba8', '#b9c2cb', '#d8dde2'] : ['#4f9de0', '#8cc4ee', '#cfe7f7'],
      hemisphere: { sky: '#ffffff', ground: '#8a7a6a', intensity: winter ? 1.5 : 1.7 },
      sun: { color: '#fff4e0', intensity: winter ? 1.2 : 2.6, position: [5, 9, 6] },
      lamps: false,
      stars: false,
      windows: 0.08,
      garua: winter,
      sea: winter ? '#5f7383' : '#2b7bb5',
      disc: null,
      daylife: true,
    };
  if (hour >= 17.5 && hour < 19)
    return {
      phase: 'atardecer',
      sky: ['#2f2b5c', '#a35d6f', '#f59a5b'],
      hemisphere: { sky: '#ffc9a8', ground: '#3a2a40', intensity: 1.3 },
      sun: { color: '#ff9a5c', intensity: 1.6, position: [-10, 3, 5] },
      lamps: true,
      stars: false,
      windows: 0.4,
      garua: winter,
      // En Lima el sol se pone sobre el mar
      sea: '#8a5c7a',
      disc: { color: '#ffb15c', height: 1.6 },
      daylife: true,
    };
  return {
    phase: 'noche',
    sky: ['#0c1220', '#101931', '#0c1220'],
    hemisphere: { sky: '#9fb4e8', ground: '#2a2230', intensity: 1.1 },
    sun: { color: '#c9d6ff', intensity: 0.9, position: [6, 8, 6] },
    lamps: true,
    stars: true,
    windows: 0.55,
    garua: winter,
    sea: '#0d1730',
    disc: { color: '#e8eefc', height: 9 },
    daylife: false,
  };
}

/** "11:40 p. m." con el formato de Perú. */
export function formatLimaTime(hour: number) {
  const date = new Date(Date.UTC(2000, 0, 1, Math.floor(hour), Math.round((hour % 1) * 60)));
  return new Intl.DateTimeFormat('es-PE', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date);
}
