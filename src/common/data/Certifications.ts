export interface Certificate {
  title: string;
  institution: string;
  detail: string;
  date: string;
  image: { src: string; width: number; height: number };
}

/**
 * Certificaciones y cursos, del más reciente al más antiguo. Para agregar uno basta con sumarlo
 * aquí: la galería se acomoda sola. Los grados y programas de estudio van en Educación.
 */
export const certificates: Certificate[] = [
  {
    title: 'Scrum Foundation (SFPC)',
    institution: 'CertiProf',
    detail: 'Certificación',
    date: '2023',
    image: { src: '/certificados/certificado1.webp', width: 1895, height: 1348 },
  },
  {
    title: 'GitHub para programadores',
    institution: 'LinkedIn Learning',
    detail: 'Curso',
    date: '2023',
    image: { src: '/certificados/certificado3.webp', width: 1287, height: 994 },
  },
];
