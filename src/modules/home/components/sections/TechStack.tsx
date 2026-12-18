import { Heading } from '@/common/components/customer-ui/Heading';
import { stackCategories, TechStacksList } from '@/common/data/stack';
import Image from 'next/image';

/** Herramientas con las que trabajo, agrupadas: va dentro de la presentación. */
export function TechStack() {
  return (
    <div className="mt-10">
      <Heading as="h3" variant="subheading" className="mb-4 text-gray-200">
        Lo que uso para crear
      </Heading>
      <dl className="space-y-4">
        {stackCategories.map((category) => (
          <div key={category} className="grid gap-2 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
            <dt className="pt-2 text-xs tracking-wider text-gray-400 uppercase">{category}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {TechStacksList.filter((tech) => tech.category === category).map(
                  ({ name, icon }) => (
                    <li
                      key={name}
                      className="border-line hover:border-brand/50 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-300 transition-colors"
                    >
                      <Image src={icon} alt="" width={16} height={16} className="size-4" />
                      {name}
                    </li>
                  )
                )}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
