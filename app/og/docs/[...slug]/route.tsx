import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';
import { getPageMeta, source } from '@/lib/source';
import { getPageImageUrl, siteUrl } from '@/lib/shared';

export const revalidate = false;

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

// Brand palette from @lightcone-research/brand/tokens.css
const COLORS = {
  parchment: '#f8f7f3',
  darkerParchment: '#efeae0',
  antiqueGold: '#a67c3c',
  blueInk: '#4e5a70',
  charcoal: '#221f20',
  mushroomCap: '#8b7d70',
};

const fontsDir = path.join(process.cwd(), 'app/og/fonts');
const logoPath = path.join(process.cwd(), 'public/img/logo-mark-gold.svg');

const assetsPromise = Promise.all([
  readFile(path.join(fontsDir, 'Quattrocento-Regular.ttf')),
  readFile(path.join(fontsDir, 'Quattrocento-Bold.ttf')),
  readFile(path.join(fontsDir, 'Newsreader-Regular.ttf')),
  readFile(path.join(fontsDir, 'Alegreya-Medium.ttf')),
  readFile(logoPath, 'utf-8'),
]).then(([quattrocentoRegular, quattrocentoBold, newsreaderRegular, alegreyaMedium, logoSvg]) => {
  // Inline the fill colour so Satori/resvg renders the SVG without CSS class rules.
  const inlinedLogo = logoSvg
    .replace(/<defs>[\s\S]*?<\/defs>/, '')
    .replaceAll('class="cls-1"', `fill="${COLORS.antiqueGold}"`);

  return {
    fonts: [
      { name: 'Quattrocento', data: quattrocentoRegular, weight: 400 as const, style: 'normal' as const },
      { name: 'Quattrocento', data: quattrocentoBold, weight: 700 as const, style: 'normal' as const },
      { name: 'Newsreader', data: newsreaderRegular, weight: 400 as const, style: 'normal' as const },
      { name: 'Alegreya', data: alegreyaMedium, weight: 500 as const, style: 'normal' as const },
    ],
    logoDataUri: `data:image/svg+xml;base64,${Buffer.from(inlinedLogo).toString('base64')}`,
  };
});

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const { fonts, logoDataUri } = await assetsPromise;
  const { isHome, displayTitle, sectionLabel, description } = getPageMeta(page);

  const host = new URL(siteUrl).host;
  const displayUrl = page.url === '/' ? host : `${host}${page.url}`;

  // Scale title slightly for longer headings so everything fits comfortably.
  const titleFontSize = isHome ? 76 : displayTitle.length > 36 ? 56 : displayTitle.length > 24 ? 64 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          padding: '64px 76px 56px 76px',
          backgroundImage: `linear-gradient(135deg, ${COLORS.parchment} 0%, ${COLORS.parchment} 58%, ${COLORS.darkerParchment} 100%)`,
          color: COLORS.charcoal,
          overflow: 'hidden',
        }}
      >
        {/* Subtle astronomical chart geometry echoing lightconeresearch.org */}
        <svg
          width="780"
          height="630"
          viewBox="0 0 780 630"
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            opacity: 0.16,
          }}
        >
          <circle cx="620" cy="315" r="110" fill="none" stroke={COLORS.mushroomCap} strokeWidth="1.2" />
          <circle cx="620" cy="315" r="210" fill="none" stroke={COLORS.mushroomCap} strokeWidth="1.2" />
          <circle cx="620" cy="315" r="310" fill="none" stroke={COLORS.antiqueGold} strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="620" cy="315" r="410" fill="none" stroke={COLORS.mushroomCap} strokeWidth="1" />
          <line x1="620" y1="0" x2="620" y2="630" stroke={COLORS.mushroomCap} strokeWidth="1" />
          <line x1="180" y1="315" x2="780" y2="315" stroke={COLORS.mushroomCap} strokeWidth="1" />
          <line x1="330" y1="25" x2="780" y2="475" stroke={COLORS.antiqueGold} strokeWidth="1" />
          <line x1="780" y1="155" x2="330" y2="605" stroke={COLORS.antiqueGold} strokeWidth="1" />
        </svg>

        {/* Top subtle gold bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            backgroundImage: `linear-gradient(90deg, ${COLORS.antiqueGold} 0%, rgba(166, 124, 60, 0.25) 100%)`,
          }}
        />

        {/* Brand header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <img src={logoDataUri} width={44} height={52} alt="" />
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'baseline',
              gap: 10,
              fontFamily: 'Alegreya',
              fontWeight: 500,
              fontSize: 28,
              letterSpacing: '0.12em',
            }}
          >
            <span style={{ color: COLORS.antiqueGold }}>LIGHTCONE</span>
            <span style={{ color: COLORS.blueInk }}>
              {isHome ? 'RESEARCH' : 'RESEARCH STACK'}
            </span>
          </div>
        </div>

        {/* Main title and description */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            flex: 1,
            maxWidth: 940,
            paddingTop: 12,
            paddingBottom: 16,
          }}
        >
          {sectionLabel && (
            <div
              style={{
                display: 'flex',
                fontFamily: 'Alegreya',
                fontWeight: 500,
                fontSize: 24,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: COLORS.blueInk,
                marginBottom: 12,
              }}
            >
              {sectionLabel}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              fontFamily: 'Quattrocento',
              fontWeight: 400,
              fontSize: titleFontSize,
              lineHeight: 1.12,
              color: COLORS.antiqueGold,
              letterSpacing: '-0.01em',
            }}
          >
            {displayTitle}
          </div>

          {description && (
            <div
              style={{
                display: 'flex',
                fontFamily: 'Newsreader',
                fontWeight: 400,
                fontSize: isHome ? 34 : 30,
                lineHeight: 1.4,
                color: COLORS.charcoal,
                marginTop: 22,
                maxWidth: 880,
              }}
            >
              {description}
            </div>
          )}
        </div>

        {/* Footer hairline + URL */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div
            style={{
              width: '100%',
              height: 1.5,
              backgroundImage: `linear-gradient(90deg, rgba(166, 124, 60, 0.55) 0%, rgba(166, 124, 60, 0.08) 100%)`,
            }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: 'Alegreya',
              fontWeight: 500,
              fontSize: 22,
              letterSpacing: '0.06em',
              color: COLORS.blueInk,
            }}
          >
            <span>{displayUrl}</span>
            <span style={{ color: COLORS.mushroomCap, fontSize: 20, letterSpacing: '0.12em' }}>
              DOCUMENTATION
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fonts,
    },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
