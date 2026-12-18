'use client';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/common/components/shadcn-ui/dialog';
import { X } from 'lucide-react';
import Image from 'next/image';
import { useCertificateModalStore } from '../../store/useCertificateModalStore';

export function CertificateDialog() {
  const { selectedCertificate, isOpen, closeModal } = useCertificateModalStore();
  if (!selectedCertificate) return null;

  const { title, institution, detail, date, image } = selectedCertificate;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      {/* El ancho depende también del alto de la ventana, para que la imagen entre completa */}
      <DialogContent className="bg-surface gap-0 overflow-hidden border-neutral-700 p-0 text-white sm:max-w-[min(48rem,calc((100dvh-8rem)*1.29))]">
        <div className="flex items-start gap-4 border-b border-neutral-700 px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <DialogTitle className="text-base leading-snug">{title}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {institution} · {detail} · {date}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Cerrar certificado"
            className="-mr-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-gray-400 transition-colors hover:bg-neutral-700 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogClose>
        </div>
        <Image
          src={image.src}
          alt={`${title}, ${institution}`}
          width={image.width}
          height={image.height}
          className="h-auto w-full"
        />
      </DialogContent>
    </Dialog>
  );
}
