import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Banner } from 'fumadocs-ui/components/banner';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { appName, siteUrl } from '@/lib/shared';
import './global.css';

// Relative metadata URLs, such as social card images, resolve against this deployment: a Vercel preview
// advertises the images it renders itself, so it can be used to check the cards it would ship.
const deploymentUrl =
  process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(deploymentUrl),
  title: {
    default: appName,
    template: `%s · ${appName}`,
  },
  description: 'Rigorous and reproducible research with AI agents.',
  icons: { icon: { url: '/img/logo-mark-gold.svg', type: 'image/svg+xml' } },
  openGraph: {
    siteName: appName,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // Opts the page into the Lightcone brand tokens, whose dark scheme
      // follows the `dark` class the theme provider toggles.
      className="lightcone-brand"
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <RootProvider>
          {/* Readers can close the banner; its id remembers that they did. */}
          <Banner id="public-beta">
            Public beta:&nbsp;
            <a href="https://discord.gg/EbG6JKuyAx" className="underline">
              join our Discord
            </a>
            <span className="max-sm:hidden">&nbsp;to share feedback and suggestions</span>
          </Banner>
          {children}
        </RootProvider>
        <Analytics />
      </body>
    </html>
  );
}
