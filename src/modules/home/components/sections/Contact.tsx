import { Text } from '@/common/components/customer-ui/Text';
import { site } from '@/common/data/site';
import { socialProfiles } from '@/common/data/social';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import type { ReactNode } from 'react';
import { CopyEmail } from './CopyEmail';
import { Section } from './Section';

const linkedin = socialProfiles.find(({ id }) => id === 'linkedin');
// Si no cabe en una línea, el correo se parte justo antes de la arroba
const [emailUser, emailDomain] = site.email.split('@');

interface RowProps {
  icon: ReactNode;
  title: string;
  detail: ReactNode;
  action: ReactNode;
}

function Row({ icon, title, detail, action }: RowProps) {
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="border-line bg-surface grid size-[30px] shrink-0 place-items-center rounded-md border text-gray-300">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm md:text-base">{title}</h3>
        <p className="text-sm text-gray-400">{detail}</p>
      </div>
      {action}
    </div>
  );
}

function OpenLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="hover:text-brand inline-flex shrink-0 items-center gap-1.5 text-sm text-gray-400 transition-colors"
    >
      <ArrowUpRight className="size-4" aria-hidden="true" />
      Abrir
    </a>
  );
}

export function Contact() {
  return (
    <Section id="contacto" title="¿Trabajamos juntos?">
      <Text className="leading-relaxed">
        Si tienes un proyecto, una vacante o una idea que quieras llevar a producción, escríbeme.
        Puedo ayudarte con el frontend, el backend o el producto completo. Estoy en {site.location}.
      </Text>

      <div className="mt-5 mb-6">
        <Row
          icon={<Mail className="size-4" />}
          title="Correo"
          detail={
            <a href={`mailto:${site.email}`} className="hover:text-brand transition-colors">
              {emailUser}
              <wbr />@{emailDomain}
            </a>
          }
          action={<CopyEmail email={site.email} />}
        />
        {linkedin && (
          <Row
            icon={linkedin.icon}
            title={linkedin.name}
            detail={linkedin.handle}
            action={<OpenLink href={linkedin.url} label="Abrir mi LinkedIn" />}
          />
        )}
        <Row
          icon={<FileText className="size-4" />}
          title="Currículum"
          detail="Mi CV en PDF"
          action={<OpenLink href={site.cv} label="Abrir mi currículum" />}
        />
      </div>
    </Section>
  );
}
