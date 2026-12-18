import { Container } from '@/common/components/customer-ui/Container';
import { Heading } from '@/common/components/customer-ui/Heading';
import { Text } from '@/common/components/customer-ui/Text';
import projects, { type Project } from '@/common/data/Proyectos';
import { GithubIcon } from '@/common/icons/GithubIcon';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BackLink } from './components/BackLink';
import { ProjectGallery } from './components/ProjectGallery';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs tracking-wider text-gray-400 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-gray-200">{children}</dd>
    </div>
  );
}

export function ProjectDetailView({ project }: { project: Project }) {
  const {
    title,
    summary,
    description,
    category,
    context,
    status,
    tech,
    website,
    github,
    caseStudy,
  } = project;
  const index = projects.findIndex(({ handle }) => handle === project.handle);
  const next = projects[(index + 1) % projects.length];

  return (
    <Container as="main" size="container" className="py-10 text-white">
      <BackLink href="/proyectos" label="Proyectos" />

      <p className="text-brand text-sm font-medium">
        {[category, context && `con ${context}`].filter(Boolean).join(' · ')}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Heading as="h1" variant="display">
          {title}
        </Heading>
        {status && (
          <span className="rounded-full border border-amber-200/30 px-2.5 py-0.5 text-xs text-amber-200">
            {status}
          </span>
        )}
      </div>
      <Text className="mt-3 text-lg leading-relaxed">{summary}</Text>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 font-medium text-gray-950 transition-colors hover:bg-gray-200"
        >
          Visitar sitio
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
        {github && (
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-gray-200 transition-colors hover:border-gray-600 hover:text-white"
          >
            <GithubIcon size={16} />
            Ver código
          </a>
        )}
      </div>

      <div className="mt-10">
        <ProjectGallery title={title} website={website} images={project.images} />
      </div>

      <div className="border-line mt-12 grid gap-10 border-t pt-10 md:grid-cols-[minmax(0,1fr)_200px]">
        {caseStudy ? (
          <div className="space-y-8">
            <section>
              <Heading as="h2">El reto</Heading>
              <Text className="mt-3 leading-relaxed">{caseStudy.challenge}</Text>
            </section>
            <section>
              <Heading as="h2">Lo que hice</Heading>
              <ul className="mt-3 list-outside list-disc space-y-1.5 pl-5 text-gray-300 marker:text-gray-500">
                {caseStudy.work.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <Heading as="h2">Resultado</Heading>
              <Text className="mt-3 leading-relaxed">{caseStudy.result}</Text>
            </section>
          </div>
        ) : (
          <section>
            <Heading as="h2">Sobre el proyecto</Heading>
            <Text className="mt-3 leading-relaxed">{description}</Text>
          </section>
        )}
        <dl className="space-y-5">
          <Fact label="Tecnologías">
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {tech.map((name) => (
                <li
                  key={name}
                  className="border-line bg-surface rounded-md border px-2 py-0.5 text-xs text-gray-300"
                >
                  {name}
                </li>
              ))}
            </ul>
          </Fact>
          <Fact label="Sitio">
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand break-all underline-offset-4 hover:underline"
            >
              {new URL(website).host}
            </a>
          </Fact>
        </dl>
      </div>

      {next.handle !== project.handle && (
        <Link
          href={`/proyectos/${next.handle}`}
          className="group border-line mt-14 flex items-center gap-4 rounded-xl border p-3 transition-colors hover:border-gray-600"
        >
          <span className="relative aspect-[16/9] w-28 shrink-0 overflow-hidden rounded-md sm:w-36">
            <Image
              src={next.images[0]}
              alt=""
              fill
              sizes="144px"
              className="object-cover object-top"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs tracking-wider text-gray-400 uppercase">
              Siguiente proyecto
            </span>
            <span className="group-hover:text-brand mt-0.5 block font-medium text-white transition-colors">
              {next.title}
            </span>
          </span>
          <ArrowRight
            className="group-hover:text-brand mr-2 size-5 shrink-0 text-gray-400 transition-colors"
            aria-hidden="true"
          />
        </Link>
      )}
    </Container>
  );
}
