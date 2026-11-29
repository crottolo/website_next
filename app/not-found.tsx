import { Metadata, Viewport } from 'next';
import { NotFoundContent } from '@/components/NotFoundContent';

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#A855F7',
};

export const metadata: Metadata = {
  title: 'Pagina non trovata - 404',
  description: 'La pagina che stai cercando non esiste o è stata spostata.',
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Pagina non trovata - 404 | Opponiti.com',
    description: 'La pagina che stai cercando non esiste o è stata spostata.',
    images: [
      {
        url: '/og-404.jpg',
        width: 1200,
        height: 630,
        alt: 'Pagina 404 - Opponiti.com',
      },
    ],
  },
};

export default function NotFound() {
  return <NotFoundContent />;
}
