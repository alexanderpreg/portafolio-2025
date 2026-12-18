import { Text } from '@/common/components/customer-ui/Text';
import { Section } from './Section';
import { TechStack } from './TechStack';

export function About() {
  return (
    <Section id="sobre-mi" title="¡Hola, mundo!">
      <div className="space-y-4">
        <Text className="leading-relaxed">
          Soy Tech Lead y Software Engineer. Desarrollo aplicaciones web de principio a fin, de la
          arquitectura y la base de datos a la interfaz y el despliegue en la nube. Hoy lidero el
          equipo de desarrollo de PlayGroup Latam.
        </Text>
        <Text className="leading-relaxed">
          Fuera del código: la música, el gimnasio, el anime, las películas y las series. También me
          gusta seguir aprendiendo y evolucionar constantemente.
        </Text>
      </div>
      <TechStack />
    </Section>
  );
}
