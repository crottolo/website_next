import { Metadata } from 'next';
import { NotFoundContent } from '@/components/NotFoundContent';

export const metadata: Metadata = {
  title: 'Pagina non trovata - 404 | Crottolo',
  description: 'La pagina che stai cercando non esiste o è stata spostata.',
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Pagina non trovata - 404 | Crottolo',
    description: 'La pagina che stai cercando non esiste o è stata spostata.',
    images: [
      {
        url: '/og-404.jpg',
        width: 1200,
        height: 630,
        alt: 'Pagina 404 - Crottolo',
      },
    ],
  },
};

export default function NotFound() {
  return <NotFoundContent />;
}
