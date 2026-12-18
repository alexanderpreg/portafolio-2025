'use client';

import projects from '@/common/data/Proyectos';
import { Gem } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import type { Job } from '../../data/experience';
import { formatDuration, formatPeriod } from './period';

const VISIBLE_SKILLS = 3;

const subscribe = () => () => {};
const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}`;
};

/** Mes actual, solo en el navegador: así la duración del trabajo actual no queda desfasada. */
function useToday() {
  return useSyncExternalStore(subscribe, currentMonth, () => null);
}

function useDuration(period: Pick<Job, 'start' | 'end'>) {
  const today = useToday();
  if (period.end) return formatDuration(period, period.end);
  return today && formatDuration(period, today);
}

function Bullets({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <>
      <p className="mt-3 font-medium text-white">{title}</p>
      <ul className="mt-1 list-outside list-disc space-y-1 pl-4 marker:text-gray-500">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function CompanyName({ company, url }: Pick<Job, 'company' | 'url'>) {
  if (!url) return company;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:text-brand hover:underline"
    >
      {company}
    </a>
  );
}

function Logo({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={48}
      height={48}
      className="size-12 shrink-0 rounded-md bg-white object-cover"
    />
  );
}

/** Fechas, descripción, aptitudes y proyectos de un cargo. */
function RoleBody({ job }: { job: Job }) {
  const { summary, tasks, achievements, location, stack = [] } = job;
  const [expanded, setExpanded] = useState(false);
  const [allSkills, setAllSkills] = useState(false);
  const duration = useDuration(job);

  const media = (job.projects ?? []).flatMap((item) => {
    const page = item.handle && projects.find(({ handle }) => handle === item.handle);
    return page ? [{ ...item, image: page.images[0], handle: page.handle }] : [];
  });
  const hasMore = Boolean(job.projects?.length || tasks?.length || achievements?.length);
  const skills = allSkills ? stack : stack.slice(0, VISIBLE_SKILLS);
  const hiddenSkills = stack.length - VISIBLE_SKILLS;

  return (
    <>
      <p className="text-sm text-gray-400">
        {formatPeriod(job)}
        {duration && ` · ${duration}`}
      </p>
      {location && <p className="text-sm text-gray-400">{location}</p>}

      {(summary || hasMore) && (
        // Cerrada muestra el resumen; el resto queda en el HTML para los buscadores
        <div className="mt-3 text-sm leading-relaxed text-gray-300">
          <p>
            {summary}
            {hasMore && !expanded && (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="hover:text-brand ml-1 cursor-pointer text-gray-400 hover:underline"
              >
                …ver más
              </button>
            )}
          </p>
          <div hidden={!expanded}>
            {job.projects?.length ? (
              <>
                <p className="mt-3 font-medium text-white">Proyectos</p>
                <ul className="mt-1 list-outside list-disc space-y-1 pl-4 marker:text-gray-500">
                  {job.projects.map(({ name, type, description }) => (
                    <li key={name}>
                      <span className="text-white">
                        {name}
                        {type && ` (${type})`}:
                      </span>{' '}
                      {description}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <Bullets title="Logros" items={achievements} />
            <Bullets title="Lo que hice" items={tasks} />
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="hover:text-brand mt-2 cursor-pointer text-gray-400 hover:underline"
            >
              ver menos
            </button>
          </div>
        </div>
      )}

      {stack.length > 0 && (
        <p className="mt-3 flex items-start gap-2 text-sm text-gray-200">
          <Gem className="mt-0.5 size-4 shrink-0 text-gray-400" aria-hidden="true" />
          <span>
            {skills.join(', ')}
            {hiddenSkills > 0 && (
              <button
                type="button"
                onClick={() => setAllSkills((value) => !value)}
                className="hover:text-brand ml-1 cursor-pointer font-medium text-gray-400 hover:underline"
              >
                {allSkills
                  ? 'ver menos'
                  : `y ${hiddenSkills} ${hiddenSkills === 1 ? 'aptitud' : 'aptitudes'} más`}
              </button>
            )}
          </span>
        </p>
      )}

      {/* Proyectos con página propia, como los archivos adjuntos de LinkedIn */}
      {media.length > 0 && (
        <ul className="mt-3 space-y-2">
          {media.map(({ name, type, image, handle }) => (
            <li key={handle}>
              <Link href={`/proyectos/${handle}`} className="group flex w-fit items-center gap-3">
                <Image
                  src={image}
                  alt=""
                  width={112}
                  height={64}
                  className="border-line h-14 w-24 shrink-0 rounded-md border object-cover"
                />
                <span className="text-sm">
                  <span className="group-hover:text-brand block font-medium text-white group-hover:underline">
                    {name}
                  </span>
                  {type && <span className="block text-gray-400">{type}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const ENTRY = 'border-line border-b py-5 first:pt-0 last:border-b-0';

/** Un trabajo, o varios cargos en la misma empresa agrupados como en LinkedIn. */
export function ExperienceEntry({ roles }: { roles: Job[] }) {
  const [latest] = roles;
  const first = roles.at(-1) ?? latest;
  const total = useDuration({ start: first.start, end: latest.end });

  if (roles.length === 1) {
    return (
      <li className={`${ENTRY} flex gap-3 sm:gap-4`}>
        <Logo src={latest.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="leading-snug font-semibold text-white">{latest.role}</h3>
          <p className="text-sm text-gray-200">
            <CompanyName company={latest.company} url={latest.url} />
            {latest.employment && ` · ${latest.employment}`}
          </p>
          <RoleBody job={latest} />
        </div>
      </li>
    );
  }

  return (
    <li className={ENTRY}>
      <div className="flex items-center gap-3 sm:gap-4">
        <Logo src={latest.logo} />
        <div className="min-w-0">
          <h3 className="leading-snug font-semibold text-white">
            <CompanyName company={latest.company} url={latest.url} />
          </h3>
          {total && <p className="text-sm text-gray-200">{total}</p>}
        </div>
      </div>

      <ol className="mt-4">
        {roles.map((role, index) => (
          <li key={role.role + role.start} className="flex gap-3 pb-6 last:pb-0 sm:gap-4">
            {/* Punto y línea que unen los cargos, bajo el logo */}
            <div className="flex w-12 shrink-0 flex-col items-center" aria-hidden="true">
              <span className="mt-1.5 size-2 rounded-full bg-gray-500" />
              {index < roles.length - 1 && <span className="mt-2 -mb-4 w-0.5 flex-1 bg-gray-700" />}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="leading-snug font-semibold text-white">{role.role}</h4>
              {role.employment && <p className="text-sm text-gray-200">{role.employment}</p>}
              <RoleBody job={role} />
            </div>
          </li>
        ))}
      </ol>
    </li>
  );
}
