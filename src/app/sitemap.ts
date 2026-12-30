import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/years',
    '/branches',
    '/search',
    '/contribute',
    '/contribution-status',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  const supabase = await createClient();
  if (!supabase) return staticRoutes;

  const [{ data: years }, { data: branches }, { data: subjects }] =
    await Promise.all([
      supabase.from('academic_years').select('slug').eq('is_active', true),
      supabase.from('branches').select('slug').eq('is_active', true),
      supabase
        .from('subjects')
        .select('slug')
        .eq('is_active', true)
        .eq('is_archived', false),
    ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...(years ?? []).map((y) => ({
      url: `${baseUrl}/years/${y.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...(branches ?? []).map((b) => ({
      url: `${baseUrl}/branches/${b.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...(subjects ?? []).map((s) => ({
      url: `${baseUrl}/subjects/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
