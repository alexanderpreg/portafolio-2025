import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ButtonPortafolio() {
  return (
    <Link
      href="/proyectos"
      className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-gradient-to-b from-gray-500/20 to-gray-500/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-slate-900"
    >
      Ver todos los proyectos
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
