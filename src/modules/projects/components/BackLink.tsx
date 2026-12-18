import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function BackLink({ href, label = 'Volver' }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="group mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}
