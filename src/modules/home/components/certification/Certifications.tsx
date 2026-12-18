import { certificates } from '@/common/data/Certifications';
import { cn } from '@/lib/utils';
import { CertificateCard } from './CertificateCard';

/** En celular se desliza con el dedo; desde tablet es una cuadrícula que crece hacia abajo. */
export function Certifications() {
  return (
    <ul
      className={cn(
        '-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]',
        'sm:mx-0 sm:grid sm:gap-x-5 sm:gap-y-8 sm:overflow-visible sm:p-0',
        certificates.length < 3 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
      )}
    >
      {certificates.map((certificate) => (
        <li key={certificate.title} className="w-[78%] shrink-0 snap-start sm:w-auto">
          <CertificateCard certificate={certificate} />
        </li>
      ))}
    </ul>
  );
}
