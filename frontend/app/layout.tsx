import './globals.css'

import {SpeedInsights} from '@vercel/speed-insights/next'
import type {Metadata} from 'next'
import {draftMode, headers} from 'next/headers'
import {VisualEditing} from 'next-sanity/visual-editing'
import {Toaster} from 'sonner'

import DraftModeToast from '@/app/components/DraftModeToast'
import Footer from '@/app/components/Footer'
import FdFooter from '@/app/components/FdFooter'
import FdNav from '@/app/components/FdNav'
import Header from '@/app/components/Header'
import {sanityFetch, SanityLive} from '@/sanity/lib/live'
import {settingsQuery} from '@/sanity/lib/queries'
import {resolveOpenGraphImage} from '@/sanity/lib/utils'
import {handleError} from '@/app/client-utils'
import {LOGO_URL} from '@/lib/media'
import {SITE_DESCRIPTION, SITE_NAME, SITE_URL} from '@/lib/site'

/**
 * Generate metadata for the page.
 * Learn more: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#generatemetadata-function
 */
export async function generateMetadata(): Promise<Metadata> {
  const {data: settings} = await sanityFetch({
    query: settingsQuery,
    // Metadata should never contain stega
    stega: false,
  })
  const title = SITE_NAME
  const description = SITE_DESCRIPTION

  const ogImage = resolveOpenGraphImage(settings?.ogImage)
  let metadataBase: URL = new URL(SITE_URL)
  try {
    if (settings?.ogImage?.metadataBase) metadataBase = new URL(settings.ogImage.metadataBase)
  } catch {
    // keep the default
  }
  return {
    metadataBase,
    title: {
      template: `%s | ${title}`,
      default: title,
    },
    description,
    icons: {icon: LOGO_URL, apple: LOGO_URL},
    alternates: {canonical: '/'},
    openGraph: {
      type: 'website',
      siteName: title,
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
    twitter: {card: 'summary_large_image', title, description},
  }
}

// Free look-alikes for Futura (Jost) and Century Gothic (Montserrat), used only on devices that do not have the real fonts.
// Loaded with a normal stylesheet link (not next/font) so the build does not depend on the font loader.
const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Jost:wght@500;700&family=Montserrat:wght@400;700&display=swap'

export default async function RootLayout({children}: LayoutProps<'/'>) {
  const {isEnabled: isDraftMode} = await draftMode()
  const isFd = (await headers()).get('x-fd') === '1'

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONT_CSS} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: SITE_NAME,
              alternateName: 'Techniques for Effective Alcohol Management',
              url: SITE_URL,
              description: SITE_DESCRIPTION,
            }).replace(/</g, '\\u003c'),
          }}
        />
        <a className="skip" href="#main">Skip to content</a>
        <div className="min-h-screen">
          {/* The <Toaster> component is responsible for rendering toast notifications used in /app/client-utils.ts and /app/components/DraftModeToast.tsx */}
          <Toaster />
          {isDraftMode && (
            <>
              <DraftModeToast />
              {/*  Enable Visual Editing, only to be rendered when Draft Mode is enabled */}
              <VisualEditing />
            </>
          )}
          {/* The <SanityLive> component is responsible for making all sanityFetch calls in your application live, so should always be rendered. */}
          <SanityLive onError={handleError} />
          {isFd ? <FdNav /> : <Header />}
          <main id="main">{children}</main>
          {isFd ? <FdFooter /> : <Footer />}
        </div>
        <SpeedInsights />
      </body>
    </html>
  )
}
