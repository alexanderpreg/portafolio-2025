import { Container } from '@/common/components/customer-ui/Container';
import { Heading } from '@/common/components/customer-ui/Heading';
import { Text } from '@/common/components/customer-ui/Text';
import projects from '@/common/data/Proyectos';
import { BackLink } from './components/BackLink';
import { ProjectGrid } from './components/ProjectGrid';

export function ProjectsView() {
  return (
    <Container as="main" size="container" className="py-10 text-white">
      <BackLink href="/" label="Inicio" />
      <Heading as="h1" variant="display">
        Proyectos
      </Heading>
      <Text className="mt-3 mb-8 max-w-xl leading-relaxed">
        Sitios, tiendas y sistemas que diseñé y desarrollé, algunos con equipos como Nerd.
      </Text>
      <ProjectGrid projects={projects} />
    </Container>
  );
}
