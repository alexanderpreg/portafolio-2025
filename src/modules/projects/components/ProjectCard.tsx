import type { Project } from '@/common/data/Proyectos';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { BrowserFrame } from './BrowserFrame';

export function ProjectCard({ project }: { project: Project }) {
  const { handle, title, summary, category, context, status, tech, website, images } = project;
  const [cover, peek] = images;

  return (
    <Link href={`/proyectos/${handle}`} className="group block rounded-xl">
      <BrowserFrame
        url={website}
        className="group-hover:border-brand/50 transition-colors duration-300"
      >
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={cover}
            alt={`Captura de ${title}`}
            fill
            sizes="(min-width: 768px) 360px, 100vw"
            className="object-cover object-top"
          />
          {/* Al pasar el mouse asoma la segunda captura */}
          {peek && (
            <Image
              src={peek}
              alt=""
              fill
              sizes="(min-width: 768px) 360px, 100vw"
              className="object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          {status && (
            <span className="absolute top-2 right-2 rounded-full bg-gray-950/85 px-2 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur">
              {status}
            </span>
          )}
        </div>
      </BrowserFrame>

      <div className="mt-3 flex items-start justify-between gap-3">
        <h3 className="group-hover:text-brand font-medium text-white transition-colors">{title}</h3>
        <ArrowUpRight className="group-hover:text-brand mt-0.5 size-4 shrink-0 text-gray-500 transition-colors duration-300" />
      </div>
      <p className="mt-0.5 text-sm text-gray-300">{summary}</p>
      <p className="mt-1.5 text-xs text-gray-400">
        {[category, context, tech.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}
      </p>
    </Link>
  );
}
