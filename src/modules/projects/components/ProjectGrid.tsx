'use client';

import type { Project, ProjectCategory } from '@/common/data/Proyectos';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { ProjectCard } from './ProjectCard';

const PLURAL: Record<ProjectCategory, string> = {
  'Sitio web': 'Sitios web',
  'E-commerce': 'E-commerce',
  Sistema: 'Sistemas',
  Herramienta: 'Herramientas',
};

/** Filtros por tipo: solo aparecen los que tienen proyectos. */
export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectCategory | null>(null);

  const counts = new Map<ProjectCategory, number>();
  for (const { category } of projects) counts.set(category, (counts.get(category) ?? 0) + 1);
  const options: [ProjectCategory | null, string, number][] = [
    [null, 'Todos', projects.length],
    ...[...counts].map(([category, count]): [ProjectCategory, string, number] => [
      category,
      PLURAL[category],
      count,
    ]),
  ];
  const visible = filter ? projects.filter(({ category }) => category === filter) : projects;

  return (
    <>
      <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {options.map(([value, label, count]) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              'flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors',
              filter === value
                ? 'border-brand bg-brand/10 text-white'
                : 'border-line text-gray-400 hover:border-gray-600 hover:text-white'
            )}
          >
            {label}
            <span className="text-xs text-gray-500">{count}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-x-6 gap-y-10 md:grid-cols-2">
        {visible.map((project) => (
          <div
            key={project.handle}
            className="motion-safe:animate-in motion-safe:fade-in duration-500"
          >
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    </>
  );
}
