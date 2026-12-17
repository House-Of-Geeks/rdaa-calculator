import type { Metadata } from 'next';

// Internal dashboard: keep it out of search results and drop the homepage
// canonical inherited from the root layout.
export const metadata: Metadata = {
  title: 'Analytics',
  description: 'Internal analytics dashboard',
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: null,
  },
  openGraph: null,
  twitter: null,
};

export default function AnalyticsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
