import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Only the public calculator page. The internal /analytics dashboard is left
// out and marked noindex in app/analytics/layout.tsx.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL + '/',
    },
  ];
}
