import type { StackCategory, TechStack } from '../types/stacks';

/** Para sumar una tecnología, agrega una línea con su grupo: se ordena sola en la sección. */
export const TechStacksList: TechStack[] = [
  { name: 'JavaScript', icon: '/tech-icon/js.svg', category: 'Frontend' },
  { name: 'TypeScript', icon: '/tech-icon/typescript.svg', category: 'Frontend' },
  { name: 'React', icon: '/tech-icon/react.svg', category: 'Frontend' },
  { name: 'Next.js', icon: '/tech-icon/nextjs-dark.svg', category: 'Frontend' },
  { name: 'Tailwind CSS', icon: '/tech-icon/tailwindcss.svg', category: 'Frontend' },
  { name: 'shadcn/ui', icon: '/tech-icon/shadcnui-dark.svg', category: 'Frontend' },
  { name: 'React Query', icon: '/tech-icon/reactquery.svg', category: 'Frontend' },
  { name: 'Zustand', icon: '/tech-icon/zustand.svg', category: 'Frontend' },
  { name: 'Vite', icon: '/tech-icon/vitejs.svg', category: 'Frontend' },
  { name: 'Laravel', icon: '/tech-icon/laravel.svg', category: 'Backend y datos' },
  { name: 'PostgreSQL', icon: '/tech-icon/postgresql.svg', category: 'Backend y datos' },
  { name: 'MySQL', icon: '/tech-icon/mysql.svg', category: 'Backend y datos' },
  { name: 'Prisma', icon: '/tech-icon/prisma-dark.svg', category: 'Backend y datos' },
  { name: 'Zod', icon: '/tech-icon/zod.svg', category: 'Backend y datos' },
  { name: 'Google Cloud', icon: '/tech-icon/googlecloud.svg', category: 'Herramientas' },
  { name: 'Vercel', icon: '/tech-icon/vercel-dark.svg', category: 'Herramientas' },
  { name: 'Cloudflare', icon: '/tech-icon/cloudflare.svg', category: 'Herramientas' },
  { name: 'Git', icon: '/tech-icon/git.svg', category: 'Herramientas' },
  { name: 'GitHub', icon: '/tech-icon/github-dark.svg', category: 'Herramientas' },
  { name: 'Figma', icon: '/tech-icon/figma.svg', category: 'Herramientas' },
];

export const stackCategories: StackCategory[] = ['Frontend', 'Backend y datos', 'Herramientas'];
