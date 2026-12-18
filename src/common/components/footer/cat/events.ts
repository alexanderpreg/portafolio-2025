/** Aviso de que se copió el correo, para que el gato del footer lleve la carta al buzón. */
const EVENT = 'cat:mail';

export function sendLetter() {
  window.dispatchEvent(new Event(EVENT));
}

/** Devuelve la función para dejar de escuchar. */
export function onLetter(handler: () => void) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
