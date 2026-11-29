import type { Metadata } from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';
import PublicSiteLayout from '@/components/PublicSiteLayout';
import ErrorTelemetryProvider from '@/components/telemetry/ErrorTelemetryProvider';
import { Analytics } from '@vercel/analytics/next';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://escape-nine-lake.vercel.app');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Himalayan Escape 2026 | Manali & Kasol Christmas Expedition',
  description:
    'Join Himalayan Escape 2026, a 6-day, 5-night student-organized Christmas expedition from GLA University, Mathura to Manali and Kasol, from 23–28 December 2026. Book your seat for ₹6,200 per traveller.',
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: 'any' },
    ],
    apple: [
      { url: '/icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  keywords: [
    'Himalayan Escape',
    'Christmas Special 2026',
    'Manali Kasol Expedition',
    'GLA University Mathura',
    'Student Mountain Expedition',
    'Solang Valley Snow Point',
    'Atal Tunnel',
    'Sissu',
    'Kasol Riverside Camping',
    'Manikaran Sahib',
  ],
  authors: [{ name: 'Himalayan Escape Student Coordinators' }],
  openGraph: {
    title: 'Himalayan Escape 2026 | Manali & Kasol Christmas Expedition',
    description:
      'Join Himalayan Escape 2026, a 6-day, 5-night student-organized Christmas expedition from GLA University, Mathura to Manali and Kasol, from 23–28 December 2026. Book your seat for ₹6,200 per traveller.',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 800,
        height: 800,
        alt: 'Himalayan Escape 2026 Logo',
      },
      {
        url: '/images/hero-himalayas.jpg',
        width: 1200,
        height: 675,
        alt: 'Himalayan Escape 2026 | Manali & Kasol Christmas Expedition',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Himalayan Escape 2026 | Manali & Kasol Christmas Expedition',
    description:
      'Join Himalayan Escape 2026, a 6-day, 5-night student-organized Christmas expedition from GLA University, Mathura to Manali and Kasol, from 23–28 December 2026. Book your seat for ₹6,200 per traveller.',
    images: ['/images/hero-himalayas.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable} h-full scroll-smooth`}>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" sizes="any" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F5EF] text-[#171918] selection:bg-[#163C32] selection:text-white">
        <ErrorTelemetryProvider>
          <PublicSiteLayout>
            {children}
          </PublicSiteLayout>
        </ErrorTelemetryProvider>
        <Analytics />
      </body>
    </html>
  );
}
