import type { Certificate } from '@/common/data/Certifications';
import { create } from 'zustand';

interface CertificateModalStore {
  selectedCertificate: Certificate | null;
  isOpen: boolean;
  openModal: (cert: Certificate) => void;
  closeModal: () => void;
}

export const useCertificateModalStore = create<CertificateModalStore>((set) => ({
  selectedCertificate: null,
  isOpen: false,

  openModal: (cert) => set({ selectedCertificate: cert, isOpen: true }),
  // Conserva el certificado para que siga visible mientras la ventana se desvanece
  closeModal: () => set({ isOpen: false }),
}));
