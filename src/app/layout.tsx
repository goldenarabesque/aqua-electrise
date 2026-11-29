import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { JsonLd } from '@/components/seo/JsonLd';
import { entreprise, siteUrl } from '@/content/entreprise';

// Polices auto-hébergées par Next (aucune requête vers Google côté visiteur : RGPD)
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-poppins', display: 'swap' });

const titre = `Plombier & électricien à ${entreprise.ville} — ${entreprise.nomCommercial}`;
const description = `${entreprise.nomCommercial}, plomberie et électricité à ${entreprise.ville} (${entreprise.adresse.departement}) : installation, rénovation, mise aux normes, éclairage et dépannage 24h/24. Devis et estimation en ligne.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: titre, template: `%s — ${entreprise.nomCommercial}` },
  description,
  applicationName: entreprise.nomCommercial,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: entreprise.nomCommercial,
    title: titre,
    description,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: entreprise.nomCommercial }],
  },
  twitter: { card: 'summary_large_image', title: titre, description, images: ['/og.jpg'] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: '#07090f',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${poppins.variable}`}>
      <body className="bg-noir font-sans text-blanc antialiased">
        <a
          href="#contenu"
          className="sr-only z-[100] bg-jaune px-4 py-3 font-semibold text-noir focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Aller au contenu
        </a>
        <SmoothScroll />
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <JsonLd />
      </body>
    </html>
  );
}
