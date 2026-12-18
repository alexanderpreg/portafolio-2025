import { featuredProjects } from '@/common/data/Proyectos';
import { ProjectCard } from '@/modules/projects/components/ProjectCard';
import ButtonPortafolio from '../ButtonPortafolio';
import { Section } from './Section';

export function FeaturedProjects() {
  return (
    <Section id="proyectos" title="Proyectos destacados">
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.handle} project={project} />
        ))}
      </div>
      <div className="mt-10 flex justify-center">
        <ButtonPortafolio />
      </div>
    </Section>
  );
}
