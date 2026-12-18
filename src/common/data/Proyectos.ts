export type ProjectCategory = 'Sitio web' | 'E-commerce' | 'Sistema' | 'Herramienta';

export type Project = {
  handle: string;
  title: string;
  /** Una frase para las tarjetas. */
  summary: string;
  /** Texto completo de la página del proyecto. */
  description: string;
  category: ProjectCategory;
  /** Empresa o equipo con el que se hizo, si aplica. */
  context?: string;
  /** Por ejemplo 'En desarrollo'. Sin estado, el proyecto está terminado. */
  status?: string;
  tech: string[];
  website: string;
  github?: string;
  /** La primera es la portada. */
  images: string[];
  /** Se muestra en la sección de destacados del inicio. */
  featured?: boolean;
  /** El proyecto contado como caso: qué había que resolver, qué hiciste y qué se logró. */
  caseStudy?: {
    challenge: string;
    work: string[];
    result: string;
  };
};

/** Para agregar un proyecto, suma un bloque: las tarjetas, los filtros y su página se arman solos. */
const projects: Project[] = [
  {
    handle: 'marus-catalogo',
    title: 'Catálogo Marus',
    summary: 'Catálogo virtual con búsqueda de productos y pedidos a domicilio.',
    description:
      'Creé un catálogo virtual de productos con una base de datos centralizada, permitiendo a los usuarios explorar opciones de compra y realizar pedidos para domicilio. El sitio presenta una navegación sencilla, integrando opciones de búsqueda y detalles de cada producto para mejorar la experiencia de compra en línea.',
    category: 'E-commerce',
    status: 'En desarrollo',
    tech: ['JavaScript', 'Tailwind CSS', 'Cloudinary', 'Vercel'],
    website: 'https://marus.vercel.app/',
    images: ['/proyectos/marus/1.webp', '/proyectos/marus/3.webp', '/proyectos/marus/2.webp'],
    caseStudy: {
      challenge:
        'Marus Brasa necesitaba mostrar su carta en línea y recibir pedidos a domicilio sin depender solo del teléfono.',
      work: [
        'Diseñé un catálogo con búsqueda y fichas de detalle para cada producto.',
        'Centralicé los productos en una base de datos para actualizarlos desde un solo lugar.',
        'Armé el flujo para que el cliente arme su pedido a domicilio.',
      ],
      result: 'Un catálogo sencillo de recorrer, que hoy sigue creciendo con nuevas funciones.',
    },
  },
  {
    handle: 'bluehouse',
    featured: true,
    title: 'Bluehouse',
    summary: 'Plataforma inmobiliaria con filtros de búsqueda y formularios integrados.',
    description:
      'Desarrollé la plantilla frontend para Bluhouse, creando la interfaz de usuario para su plataforma inmobiliaria. Esta plantilla actúa como la base visual y estructural del proyecto. El desarrollo fue realizado durante mi tiempo en Nerd, asegurando una experiencia de usuario intuitiva y adaptable a las necesidades del sector inmobiliario.',
    category: 'Sitio web',
    context: 'Nerd',
    tech: ['JavaScript', 'Tailwind CSS', 'CSS', 'Swiper', 'Vercel'],
    website: 'https://bluhouse-beta.vercel.app/',
    images: [
      '/proyectos/bluehouse/1.webp',
      '/proyectos/bluehouse/2.webp',
      '/proyectos/bluehouse/3.webp',
    ],
    caseStudy: {
      challenge:
        'Bluhouse necesitaba una web inmobiliaria donde encontrar propiedades fuera rápido y contactar fuera simple.',
      work: [
        'Desarrollé toda la interfaz a partir del diseño, adaptada a cualquier pantalla.',
        'Construí los filtros de búsqueda de propiedades y los formularios de contacto.',
        'Dejé la plantilla lista como base para integrar el backend.',
      ],
      result:
        'Una plataforma clara y adaptable, que sirvió como base visual y estructural del proyecto.',
    },
  },
  {
    handle: 'grupo-cala',
    featured: true,
    title: 'Grupo Cala',
    summary: 'Web corporativa con catálogos de productos adaptados a cada país.',
    description:
      'Desarrollé la plantilla frontend para el Grupo Cala, implementando la interfaz de usuario tanto para la versión de Perú como la de Colombia. Esta plantilla sirve como la base visual y estructural del proyecto, sobre la cual luego se integra la parte backend para gestionar y administrar el contenido dinámico. El desarrollo fue realizado durante mi tiempo en Nerd, asegurando una experiencia de usuario optimizada y adaptable a las necesidades del negocio.',
    category: 'Sitio web',
    context: 'Nerd',
    tech: ['JavaScript', 'Tailwind CSS', 'CSS', 'Swiper', 'Vercel'],
    website: 'https://cala-frontend.vercel.app/',
    github: 'https://github.com/alexanderpreg/cala-frontend',
    images: [
      '/proyectos/grupo-cala/4.webp',
      '/proyectos/grupo-cala/3.webp',
      '/proyectos/grupo-cala/1.webp',
      '/proyectos/grupo-cala/2.webp',
    ],
    caseStudy: {
      challenge:
        'Grupo Cala necesitaba una sola web corporativa para dos países, Perú y Colombia, cada uno con sus propios productos.',
      work: [
        'Desarrollé la interfaz completa, con selección de país y catálogos por marca.',
        'Organicé los componentes para reutilizarlos en las dos versiones.',
        'Preparé la plantilla para que el backend administre el contenido dinámico.',
      ],
      result: 'Una base común para ambos países, que facilita mantener y actualizar el contenido.',
    },
  },
  {
    handle: 'fundacion-ignacia',
    title: 'Fundación Ignacia',
    summary: 'Sitio accesible para comunicar y difundir la labor de la fundación.',
    description:
      'Desarrollé la plantilla frontend para la Fundación Ignacia, proporcionando la estructura visual. Este proyecto, realizado durante mi tiempo en Nerd, fue diseñado para ofrecer una experiencia de usuario accesible y adaptable a las necesidades de la fundación, facilitando la comunicación y difusión de su labor.',
    category: 'Sitio web',
    context: 'Nerd',
    tech: ['JavaScript', 'Tailwind CSS', 'CSS', 'Swiper', 'Vercel'],
    website: 'https://fundacion-ignacia-dun.vercel.app/',
    github: 'https://github.com/alexanderpreg/fundacion-ignacia',
    images: [
      '/proyectos/fundacion-ignacia/1.webp',
      '/proyectos/fundacion-ignacia/2.webp',
      '/proyectos/fundacion-ignacia/3.webp',
    ],
    caseStudy: {
      challenge:
        'La Fundación Ignacia necesitaba difundir su labor con un sitio cercano y fácil de usar para cualquier persona.',
      work: [
        'Desarrollé la estructura visual del sitio a partir del diseño.',
        'Cuidé la accesibilidad y que se adapte bien a celulares.',
        'Organicé el contenido para contar su historia y sus actividades.',
      ],
      result: 'Un sitio accesible que ayuda a la fundación a comunicar y difundir su labor.',
    },
  },
  {
    handle: 'generador-qr',
    title: 'Generador QR',
    summary: 'Crea códigos QR personalizados de forma rápida y sencilla.',
    description:
      'Desarrollé junto a Gustavo Noriega un generador de códigos QR como mini proyecto colaborativo. Me encargué del desarrollo del frontend, diseñando una interfaz intuitiva y accesible, mientras que Gustavo implementó la funcionalidad para generar los códigos. El proyecto permite a los usuarios crear QR personalizados de manera rápida y sencilla, brindando una herramienta práctica para compartir información de forma eficiente.',
    category: 'Herramienta',
    tech: ['JavaScript', 'Tailwind CSS', 'Cloudinary', 'Vercel'],
    website: 'https://generador-de-qr-nine.vercel.app/',
    images: ['/proyectos/generadorqr/qr.webp'],
    caseStudy: {
      challenge: 'Hacer un QR personalizado suele pasar por páginas llenas de pasos y anuncios.',
      work: [
        'Diseñé y desarrollé el frontend, con una interfaz directa y accesible.',
        'Trabajé en equipo con Gustavo Noriega, que implementó la generación de los códigos.',
      ],
      result: 'Una herramienta para crear y compartir códigos QR en segundos.',
    },
  },
  {
    handle: 'sistema-marus',
    featured: true,
    title: 'Sistema de pedidos',
    summary: 'Gestión de pedidos en mesa, para llevar y delivery de una pollería.',
    description:
      'Desarrollé un sistema de pedidos para la gestión interna de una pollería, que permite administrar solicitudes de consumo en mesas, para llevar y de delivery. Este sistema genera automáticamente órdenes de compra, optimizando el flujo de trabajo y facilitando la administración de pedidos. Con una interfaz intuitiva, mejora la eficiencia operativa, permitiendo un servicio más rápido y efectivo para los clientes.',
    category: 'Sistema',
    tech: ['JavaScript', 'Tailwind CSS', 'Cloudinary', 'Vercel'],
    website: 'https://sistema-marus.vercel.app/',
    images: [
      '/proyectos/sistema-marus/2.webp',
      '/proyectos/sistema-marus/1.webp',
      '/proyectos/sistema-marus/3.webp',
    ],
    caseStudy: {
      challenge:
        'Una pollería manejaba a mano sus pedidos en mesa, para llevar y delivery, y eso hacía lento el servicio.',
      work: [
        'Desarrollé un sistema para registrar pedidos por tipo de atención.',
        'Automaticé la generación de las órdenes para cocina y caja.',
        'Diseñé una interfaz pensada para usarse rápido durante el servicio.',
      ],
      result:
        'Un flujo de pedidos ordenado, que agiliza la atención y la administración del local.',
    },
  },
  {
    handle: 'Jhigger',
    featured: true,
    title: 'Juegos Jhigger',
    summary: 'Web con una galería de imágenes que se actualiza desde Google Sheets.',
    description:
      'Desarrollé un sitio web dinámico con una galería de imágenes conectada a Google Sheets, permitiendo una fácil actualización del contenido sin conocimientos técnicos. El proyecto destaca por su interfaz intuitiva y su capacidad para mostrar y organizar imágenes de forma fluida, optimizando la experiencia del usuario.',
    category: 'Sitio web',
    tech: ['React', 'TypeScript', 'Firebase', 'Recharts'],
    website: 'https://www.juegosjhigger.pe/',
    images: ['/proyectos/jhigger/01.webp', '/proyectos/jhigger/02.webp'],
    caseStudy: {
      challenge:
        'Juegos Jhigger necesitaba mostrar sus juegos y actualizar las fotos sin depender de un programador.',
      work: [
        'Desarrollé el sitio con una galería conectada a Google Sheets.',
        'Organicé las imágenes por categorías para recorrerlas con fluidez.',
      ],
      result:
        'El cliente actualiza su galería editando una hoja de cálculo, sin conocimientos técnicos.',
    },
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

export default projects;
