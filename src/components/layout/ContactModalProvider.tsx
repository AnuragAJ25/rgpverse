'use client';

import { createContext, useContext, useState } from 'react';
import { ContactModal } from '@/components/layout/ContactModal';

interface ContactModalContextValue {
  openContactModal: () => void;
}

const ContactModalContext = createContext<ContactModalContextValue | null>(
  null
);

export function ContactModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <ContactModalContext.Provider
      value={{ openContactModal: () => setOpen(true) }}
    >
      {children}
      {open && <ContactModal onClose={() => setOpen(false)} />}
    </ContactModalContext.Provider>
  );
}

export function useContactModal() {
  return useContext(ContactModalContext);
}
