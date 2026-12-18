import type { ReactNode } from 'react';

interface SocialLinkCardProps {
  id: string;
  name: string;
  handle?: string;
  icon: ReactNode;
  url: string;
}

export function SocialLinkCard({ name, icon, url }: SocialLinkCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:border-brand relative flex w-fit items-center gap-2.5 border-b border-neutral-800 pb-2 transition-colors duration-300"
    >
      <div className="text-gray-300">{icon}</div>
      <span className="text-sm leading-none font-semibold text-gray-300">{name}</span>
    </a>
  );
}
