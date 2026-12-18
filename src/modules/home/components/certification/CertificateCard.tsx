'use client';

import type { Certificate } from '@/common/data/Certifications';
import Image from 'next/image';
import { useCertificateModalStore } from '../../store/useCertificateModalStore';

export function CertificateCard({ certificate }: { certificate: Certificate }) {
  const openModal = useCertificateModalStore((state) => state.openModal);
  const { title, institution, detail, date, image } = certificate;

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => openModal(certificate)}
      className="group block w-full cursor-pointer rounded-lg text-left"
    >
      <span className="border-line block aspect-[7/5] overflow-hidden rounded-lg border transition-colors duration-300 group-hover:border-neutral-500">
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          className="size-full object-cover"
        />
      </span>
      <span className="group-hover:text-brand mt-3 block text-sm transition-colors md:text-base">
        {title}
      </span>
      <span className="block text-sm text-gray-400">
        {institution} · {detail} · {date}
      </span>
    </button>
  );
}
