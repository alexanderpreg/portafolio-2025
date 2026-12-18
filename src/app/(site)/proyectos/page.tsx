import { ProjectsView } from '@/modules/projects/ProjectsView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Proyectos',
  description: 'Sitios, tiendas y sistemas web desarrollados por Telmo Alexander.',
  alternates: { canonical: '/proyectos' },
};

export default function page() {
  return <ProjectsView />;
}
