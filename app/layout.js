import './globals.css';
import SiteChrome from '@/components/SiteChrome';
import VisitorTracker from '@/components/VisitorTracker';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://bamtvsn.com'),
  title: { default: 'BAM TV SN — L’information au cœur de nos communautés', template: '%s | BAM TV SN' },
  description: 'BAM TV SN : actualité du Sénégal, société, sport, économie, culture, reportages et vidéos.',
  openGraph: {
    type: 'website',
    locale: 'fr_SN',
    siteName: 'BAM TV SN',
    title: 'BAM TV SN — L’information au cœur de nos communautés',
    description: 'Toute l’actualité, les vidéos et les émissions de BAM TV SN.',
    url: 'https://bamtvsn.com',
  },
};

export default function RootLayout({ children }) {
  return <html lang="fr"><body><SiteChrome>{children}</SiteChrome><VisitorTracker /></body></html>;
}
