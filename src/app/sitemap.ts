import type { MetadataRoute } from 'next';
import { chantiers } from '@/content/chantiers';
import { siteUrl } from '@/content/entreprise';
import { expertisesActives } from '@/content/expertises';

export default function sitemap(): MetadataRoute.Sitemap {
  const maintenant = new Date();
  const pages = ['', '/devis', '/estimation', '/realisations', '/mentions-legales', '/politique-de-confidentialite'];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, lastModified: maintenant, priority: p === '' ? 1 : 0.6 })),
    ...expertisesActives.map((e) => ({ url: `${siteUrl}/expertises/${e.slug}`, lastModified: maintenant, priority: 0.9 })),
    // Les chantiers de démonstration sont exclus du sitemap
    ...chantiers.filter((c) => !c.demo).map((c) => ({ url: `${siteUrl}/realisations/${c.slug}`, lastModified: maintenant, priority: 0.7 })),
  ];
}
