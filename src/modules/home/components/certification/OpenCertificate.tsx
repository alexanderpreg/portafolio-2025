'use client';

import type { Certificate } from '@/common/data/Certifications';
import { FileText } from 'lucide-react';
import { useCertificateModalStore } from '../../store/useCertificateModalStore';

interface OpenCertificateProps {
  certificate: Certificate;
  label: string;
}

export function OpenCertificate({ certificate, label }: OpenCertificateProps) {
  const openModal = useCertificateModalStore((state) => state.openModal);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${label}: ${certificate.title}`}
      onClick={() => openModal(certificate)}
      className="hover:text-brand inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm text-gray-400 transition-colors"
    >
      <FileText className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
