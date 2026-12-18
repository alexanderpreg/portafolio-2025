import { Heading } from '@/common/components/customer-ui/Heading';
import { CertificateDialog } from './components/certification/CertificateDialog';
import { Certifications } from './components/certification/Certifications';
import Education from './components/Education';
import Experiencie from './components/Experiencie';
import { Hero } from './components/hero/Hero';
import { About } from './components/sections/About';
import { Contact } from './components/sections/Contact';
import { FeaturedProjects } from './components/sections/FeaturedProjects';
import { Section } from './components/sections/Section';

export function HomeView() {
  return (
    <main className="space-y-20">
      <Hero />
      <About />
      <Section id="experiencia" title="Experiencia">
        <Experiencie />
      </Section>
      <FeaturedProjects />
      <Section id="formacion" title="Formación">
        <Education />
        <Heading as="h3" variant="subheading" className="mt-10 mb-4 text-gray-200">
          Certificaciones y cursos
        </Heading>
        <Certifications />
      </Section>
      <Contact />
      <CertificateDialog />
    </main>
  );
}
