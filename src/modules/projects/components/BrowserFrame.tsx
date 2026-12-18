import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface BrowserFrameProps {
  url: string;
  className?: string;
  children: ReactNode;
}

/** Ventana de navegador con la dirección del sitio: enmarca las capturas. */
export function BrowserFrame({ url, className, children }: BrowserFrameProps) {
  return (
    <div className={cn('border-line overflow-hidden rounded-xl border bg-gray-900', className)}>
      <div className="border-line flex h-8 items-center gap-3 border-b px-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-gray-700" />
          <span className="size-2.5 rounded-full bg-gray-700" />
          <span className="size-2.5 rounded-full bg-gray-700" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-gray-950/70 px-2 py-0.5 text-center text-[11px] text-gray-400">
          {new URL(url).host}
        </span>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
