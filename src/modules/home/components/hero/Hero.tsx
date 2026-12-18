import { Container } from '@/common/components/customer-ui/Container';
import { Heading } from '@/common/components/customer-ui/Heading';
import { Avatar, AvatarFallback, AvatarImage } from '@/common/components/shadcn-ui/avatar';
import { site } from '@/common/data/site';
import { socialProfiles } from '@/common/data/social';
import { VerifiedIcon } from '@/common/icons/VerifyIcon';
import { SocialLinkCard } from '../SocialLinkCard';
import { HeroBanner } from './HeroBanner';

export function Hero() {
  return (
    // Menos espacio que entre secciones: debajo de las redes no hace falta tanto aire
    <div className="mb-14">
      <HeroBanner />

      {/* Foto montada sobre el borde de la portada, como en LinkedIn */}
      <Container
        as="section"
        size="container"
        className="relative z-10 -mt-14 flex w-full flex-col-reverse gap-4 sm:-mt-16 md:flex-row-reverse md:items-end md:gap-6"
      >
        <div className="w-full space-y-1 md:pb-3">
          <Heading as="h1" variant="title" className="flex items-end gap-2">
            <span className="leading-none">{site.name}</span>
            <VerifiedIcon className="text-blue-500" />
          </Heading>
          <Heading as="p" variant="subtitle">
            {site.role}
          </Heading>
        </div>
        <Avatar className="ring-background size-28 shrink-0 border border-gray-700/60 ring-4 md:size-32">
          <AvatarImage src="/me3.webp" alt={site.name} className="object-cover object-top" />
          <AvatarFallback />
        </Avatar>
      </Container>

      <Container size="container" className="mt-8 text-white">
        <div className="flex w-full flex-wrap items-center gap-4">
          {socialProfiles.map((profile) => (
            <SocialLinkCard key={profile.id} {...profile} />
          ))}
        </div>
      </Container>
    </div>
  );
}
