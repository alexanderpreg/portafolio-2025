export interface JobProject {
  name: string;
  /** Qué tipo de producto es: e-commerce, web corporativa, refactor… */
  type?: string;
  description: string;
  stack: string[];
  /** `handle` del proyecto en Proyectos.ts, si tiene su propia página en el portafolio. */
  handle?: string;
}

export interface Job {
  company: string;
  role: string;
  /** Año y mes, como '2025-06'. Sin `end` es el trabajo actual. */
  start: `${number}-${number}`;
  end?: `${number}-${number}`;
  /** Como en LinkedIn: 'Jornada completa', 'Prácticas', 'Freelance'… */
  employment?: string;
  /** Ciudad y modalidad, como 'Lima, Perú · Remoto'. */
  location?: string;
  logo: string;
  url?: string;
  /** Una o dos frases: qué hacías y para quién. */
  summary?: string;
  /** Lo que construiste. */
  projects?: JobProject[];
  /** Tus tareas del día a día. */
  tasks?: string[];
  /** Resultados: qué mejoró gracias a ti, con números si los tienes. */
  achievements?: string[];
  stack?: string[];
}

/**
 * Para agregar un trabajo, suma un bloque en cualquier posición: se ordenan solos por fecha.
 * Las categorías que no se llenan no se muestran. Si asciendes, agrega el cargo nuevo con la
 * misma empresa y cierra el anterior con `end`: se agrupan solos, como en LinkedIn.
 */
const jobs: Job[] = [
  {
    company: 'PlayGroup Latam',
    role: 'Tech Lead',
    start: '2026-06',
    logo: '/play.jpg',
    url: 'https://playgrouplatam.com/',
    summary:
      'Lidero el equipo de desarrollo: defino la arquitectura de los proyectos, organizo el trabajo del equipo y cuido la calidad de lo que entregamos.',
    tasks: [
      'Definición de la arquitectura y los estándares técnicos de los proyectos.',
      'Planificación y reparto de tareas del equipo de desarrollo.',
      'Revisión de código y acompañamiento técnico a los desarrolladores.',
      'Coordinación con diseño y negocio para priorizar entregas.',
      'Supervisión de los despliegues en Google Cloud Platform.',
    ],
    stack: [
      'Liderazgo técnico',
      'Arquitectura de software',
      'Code review',
      'Next.js',
      'Laravel 12',
      'Google Cloud Platform',
    ],
  },
  {
    company: 'PlayGroup Latam',
    role: 'Software Engineer',
    start: '2025-06',
    end: '2026-05',
    logo: '/play.jpg',
    url: 'https://playgrouplatam.com/',
    summary:
      'Desarrollo soluciones para e-commerce y aplicaciones web de la empresa, abarcando frontend y backend con tecnologías modernas.',
    projects: [
      {
        name: 'Darysa',
        type: 'E-commerce',
        description:
          'Desarrollo completo del e-commerce de la marca Darysa, desde la definición de la arquitectura técnica hasta la implementación del frontend, backend, base de datos y pasarelas de pago. La solución permite una gestión eficiente del catálogo, un flujo de compra optimizado y una experiencia de usuario fluida.',
        stack: ['Next.js', 'Laravel 12', 'Tailwind CSS', 'MySQL'],
      },
      {
        name: 'PlayGroup',
        type: 'Web corporativa',
        description:
          'Participo en el frontend del sitio web de la empresa, mejorando la consistencia visual, la mantenibilidad del código y la experiencia del usuario a través de componentes reutilizables.',
        stack: ['Next.js', 'Tailwind CSS', 'TypeScript', 'Shadcn UI'],
      },
    ],
    tasks: [
      'Diseño y desarrollo de interfaces con Next.js, Tailwind CSS y Shadcn UI.',
      'Implementación de APIs RESTful y controladores con Laravel 12.',
      'Optimización de rendimiento y accesibilidad web.',
      'Despliegue y gestión de entornos en Google Cloud Platform.',
      'Colaboración con el equipo de diseño UX/UI.',
    ],
    achievements: [
      'Establecí una base sólida de componentes reutilizables y escalables en el frontend, mejorando la eficiencia del desarrollo y la coherencia visual entre proyectos.',
      'Colaboré con el equipo de diseño para garantizar la correcta implementación de interfaces de UX/UI, asegurando consistencia visual y accesibilidad en todos los dispositivos.',
      'Implementé integraciones con servicios en la nube en Google Cloud Platform.',
    ],
    stack: [
      'Next.js',
      'React',
      'Laravel 12',
      'TypeScript',
      'Tailwind CSS',
      'Shadcn UI',
      'Google Cloud Platform',
      'MySQL',
      'Vercel',
      'Git/GitHub',
    ],
  },

  {
    company: 'Nerd',
    role: 'Frontend Developer',
    start: '2024-11',
    end: '2025-02',
    logo: '/nerd.jpg',
    url: 'https://nerd.pe',
    summary:
      'Desarrollé interfaces web responsivas y dinámicas para proyectos de e-commerce, inmobiliarias, etc.',
    projects: [
      {
        name: 'Bluhouse',
        type: 'Inmobiliaria',
        description:
          'Sitio web para la promoción y venta de inmuebles con filtros dinámicos y formularios integrados.',
        stack: ['JavaScript', 'Tailwind CSS', 'HTML', 'Vercel'],
        handle: 'bluehouse',
      },
      {
        name: 'Grupo Cala',
        type: 'Web informativa',
        description:
          'Desarrollo de un sitio web corporativo para la presentación de productos de limpieza en tres países, con una estructura adaptable que permite mostrar distintos catálogos y contenidos según cada mercado.',
        stack: ['JavaScript', 'Tailwind CSS', 'HTML', 'Vercel'],
        handle: 'grupo-cala',
      },
    ],
    tasks: [
      'Maquetación con Tailwind CSS y componentes reutilizables.',
      'Implementación de mailing templates en HTML y CSS.',
      'Optimización de interfaces para SEO y rendimiento.',
      'Colaboración con diseñadores y QA para asegurar la calidad visual del producto.',
    ],
    achievements: [
      'Definí e implementé la arquitectura frontend con un enfoque modular y escalable, garantizando la mantenibilidad a largo plazo.',
      'Refactoricé componentes y estilos con Tailwind CSS, estandarizando patrones visuales y reduciendo la duplicación de código en un 30%.',
      'Optimicé el rendimiento del sitio mediante lazy loading, optimización de imágenes y división de bundles, mejorando los tiempos de carga y las métricas de Core Web Vitals.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS', 'Vercel', 'Git/GitHub'],
  },

  {
    company: 'EDteam',
    role: 'Frontend Intern',
    employment: 'Prácticas',
    start: '2024-07',
    end: '2024-09',
    logo: '/edteam.jpg',
    url: 'https://ed.team',
    summary:
      'Práctica preprofesional en el equipo de desarrollo frontend, contribuyendo a mejoras visuales y funcionales de la plataforma educativa.',
    projects: [
      {
        name: 'Refactor del módulo de cursos',
        description:
          'Actualización completa del módulo de visualización de cursos, mejorando el rendimiento y la UX.',
        stack: ['React', 'Next.js', 'Tailwind CSS'],
      },
    ],
    tasks: [
      'Desarrollo de componentes reutilizables en React y Next.js.',
      'Refactorización de módulos existentes según estándares internos.',
      'Pruebas de usabilidad y QA antes del despliegue.',
      'Documentación de nuevas funcionalidades y flujos.',
    ],
    achievements: [
      'Aprendí e implementé buenas prácticas de desarrollo en entornos de producción con React y Next.js.',
      'Refactoricé componentes y módulos siguiendo convenciones internas, mejorando la legibilidad y mantenibilidad del código.',
      'Contribuí a la mejora del rendimiento del módulo de cursos, optimizando procesos de renderizado y manejo de datos.',
      'Documenté flujos y componentes nuevos para facilitar la integración de futuros desarrolladores al proyecto.',
    ],
    stack: ['React', 'Next.js', 'Tailwind CSS', 'GitLab', 'TypeScript', 'React Query', 'Zustand'],
  },

  {
    company: 'Sonqu',
    role: 'Junior Software Engineer',
    start: '2023-04',
    end: '2024-05',
    logo: '/experiencia/sonqulogo.png',
    summary:
      'Desarrollé módulos clave del dashboard administrativo y funcionalidades de autenticación para la aplicación web Sonqu.',
    projects: [
      {
        name: 'Panel administrativo',
        description: 'Dashboard interno para gestionar recetas, categorías y usuarios.',
        stack: ['React', 'Next.js', 'Tailwind CSS'],
      },
      {
        name: 'Sistema de autenticación',
        description: 'Implementación de login seguro y gestión de sesiones con Auth.js.',
        stack: ['Auth.js', 'Next.js', 'TypeScript'],
      },
    ],
    tasks: [
      'Reduje las peticiones innecesarias del dashboard mediante caching selectivo y manejo optimizado de estados con React Query.',
      'Refactoricé componentes clave del panel administrativo, mejorando su composición y reduciendo la duplicidad de código.',
      'Implementé autenticación basada en tokens con Auth.js, integrando validaciones de sesión y control de acceso.',
      'Contribuí a establecer una arquitectura modular basada en hooks y stores de Zustand para un manejo de estado más eficiente.',
    ],
    achievements: [
      'Mejoré la eficiencia del dashboard reduciendo las consultas innecesarias con React Query.',
      'Diseñé un sistema modular de componentes que facilitó el mantenimiento futuro.',
    ],
    stack: [
      'React',
      'Auth.js',
      'TypeScript',
      'Next.js',
      'Tailwind CSS',
      'GitHub',
      'React Query',
      'Zustand',
    ],
  },
];

const sorted = [...jobs].sort((a, b) => b.start.localeCompare(a.start));

/** Cargos agrupados por empresa: los ascensos seguidos en la misma empresa van juntos. */
export const experience = sorted.reduce<Job[][]>((groups, job) => {
  const last = groups.at(-1);
  if (last?.[0].company === job.company) last.push(job);
  else groups.push([job]);
  return groups;
}, []);
