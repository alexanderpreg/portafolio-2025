import projects from '@/common/data/Proyectos';
import { site } from '@/common/data/site';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/proyectos', ...projects.map(({ handle }) => `/proyectos/${handle}`)];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
