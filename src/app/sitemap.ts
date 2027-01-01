import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site-config';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/years',
    '/branches',
    '/contribute',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
  ].map((route) => ({
    url: `${baseUrl}${route || '/'}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1.0 : 0.7,
  }));

  const supabase = createPublicClient();
  if (!supabase) return staticRoutes;

  const [{ data: years }, { data: branches }, { data: subjects }] =
    await Promise.all([
      supabase.from('academic_years').select('slug').eq('is_active', true),
      supabase.from('branches').select('slug').eq('is_active', true),
      supabase
        .from('subjects')
        .select('slug, has_mid_sem_1, has_mid_sem_2, updated_at')
        .eq('is_active', true)
        .eq('is_archived', false),
    ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...(years ?? []).map((y) => ({
      url: `${baseUrl}/years/${y.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...(branches ?? []).map((b) => ({
      url: `${baseUrl}/branches/${b.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...(subjects ?? []).flatMap((s) => {
      const lastMod = s.updated_at ? new Date(s.updated_at) : new Date();
      const entries: MetadataRoute.Sitemap = [
        {
          url: `${baseUrl}/subjects/${s.slug}`,
          lastModified: lastMod,
          changeFrequency: 'weekly',
          priority: 0.7,
        },
      ];
      if (s.has_mid_sem_1) {
        entries.push({
          url: `${baseUrl}/subjects/${s.slug}/mid-sem-1`,
          lastModified: lastMod,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
      if (s.has_mid_sem_2) {
        entries.push({
          url: `${baseUrl}/subjects/${s.slug}/mid-sem-2`,
          lastModified: lastMod,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
      return entries;
    }),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
