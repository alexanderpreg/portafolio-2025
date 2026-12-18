import { type RefObject, useEffect, useState } from 'react';

/** Indica si el elemento está en pantalla. Sirve para pausar animaciones que no se ven. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '0px') {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
