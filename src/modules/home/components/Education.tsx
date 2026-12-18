import type { Certificate } from '@/common/data/Certifications';
import Image from 'next/image';
import { OpenCertificate } from './certification/OpenCertificate';

interface EducationEvent {
  year: string;
  title: string;
  description: string;
  image: string;
  action: string;
  certificate: Certificate;
}

const events: EducationEvent[] = [
  {
    year: '(2018 - 2024)',
    title: 'Universidad Nacional Mayor De San Marcos (UNMSM)',
    description: 'Ingeniería de Software - Grado de Bachiller',
    image: '/unmsm.svg',
    action: 'Ver diploma',
    certificate: {
      title: 'Bachiller en Ingeniería de Software',
      institution: 'UNMSM',
      detail: 'Grado de bachiller',
      date: '2025',
      image: { src: '/certificados/certificado4.webp', width: 1237, height: 860 },
    },
  },
  {
    year: '(2023)',
    title: 'Programa One Oracle Next Education - Alura Latam',
    description: 'Junior Frontend Developer - 343 horas',
    image: '/alura1.png',
    action: 'Ver certificado',
    certificate: {
      title: 'Junior Frontend Developer',
      institution: 'Oracle Next Education + Alura Latam',
      detail: 'Programa de 343 horas',
      date: '2023',
      image: { src: '/certificados/certificado2.webp', width: 724, height: 510 },
    },
  },
];

export default function Education() {
  return (
    <div>
      {events.map((event) => (
        <div key={event.title} className="flex items-start gap-3 py-2 text-sm md:text-base">
          <Image
            src={event.image}
            alt=""
            className="h-auto w-[30px] rounded-xs object-cover"
            width={30}
            height={30}
          />
          <div className="flex flex-1 flex-col items-start gap-x-4 gap-y-1.5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="mb-1 text-xs text-gray-400">{event.year}</p>
              <h3>{event.title}</h3>
              <p className="text-sm text-gray-300">{event.description}</p>
            </div>
            <OpenCertificate certificate={event.certificate} label={event.action} />
          </div>
        </div>
      ))}
    </div>
  );
}
