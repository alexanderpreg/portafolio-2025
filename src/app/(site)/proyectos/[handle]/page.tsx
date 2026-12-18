import projects from '@/common/data/Proyectos';
import { ProjectDetailView } from '@/modules/projects/ProjectDetailView';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ handle: string }>;
}

export function generateStaticParams() {
  return projects.map(({ handle }) => ({ handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const project = projects.find((p) => p.handle === handle);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/proyectos/${handle}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [project.images[0]],
    },
  };
}

export default async function page({ params }: Props) {
  const { handle } = await params;
  const project = projects.find((p) => p.handle === handle);
  if (!project) notFound();

  return <ProjectDetailView project={project} />;
}
