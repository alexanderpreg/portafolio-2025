'use client';

import { sendLetter } from '@/common/components/footer/cat/events';
import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      sendLetter();
    } catch {
      // Sin permiso para el portapapeles: el correo sigue visible y seleccionable
    }
  };

  const Icon = copied ? Check : Copy;

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copiar correo"
      className="hover:text-brand inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm text-gray-400 transition-colors"
    >
      <Icon className="size-4" aria-hidden="true" />
      <span aria-live="polite">{copied ? 'Copiado' : 'Copiar'}</span>
    </button>
  );
}
