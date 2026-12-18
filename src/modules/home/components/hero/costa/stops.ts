/** Miradores de la Costa Verde: uno por sección del inicio, en el orden de la página. */
export interface Stop {
  name: string;
  /** id de la sección a la que lleva. */
  section: string;
}

export const stops: Stop[] = [
  { name: 'Sobre mí', section: 'sobre-mi' },
  { name: 'Experiencia', section: 'experiencia' },
  { name: 'Proyectos', section: 'proyectos' },
  { name: 'Formación', section: 'formacion' },
  { name: 'Contacto', section: 'contacto' },
];

/** Distancia entre miradores, en unidades de la escena. */
export const STOP_GAP = 6;
