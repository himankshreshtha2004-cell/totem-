import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/standard.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Totem Tech: turning complex business problems into working software',
  description: 'Totem Tech is a software lab in Mumbai building custom software, automation and AI products, and the maker of Velocity, the prompt co-pilot.',
  openGraph: { title: 'Totem Tech', description: 'Custom software, automation and AI products from Mumbai.', images: ['/media/posters/hero.webp'] },
};
export const viewport: Viewport = { themeColor: '#121a1a', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="preload" as="image" href="media/posters/hero.webp" fetchPriority="high" /></head>
      <body>{children}</body>
    </html>
  );
}
