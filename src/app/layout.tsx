import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { PageAtmosphere } from "@/components/layout/PageAtmosphere";
import { PixelCatFavicon } from "@/components/layout/PixelCatFavicon";
import { SiteLoader } from "@/components/layout/SiteLoader";
import { AutoScroll } from "@/components/layout/AutoScroll";
import { ReduxProvider } from "@/store/ReduxProvider";
import { PixelCat } from "@/features/cat/PixelCat";
import { SkyDebugMenu } from "@/features/debug/SkyDebugMenu";
import { profile } from "@/data/profile";
import { buildPersonJsonLd } from "@/lib/metadata";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-en",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif-en",
  display: "swap",
  adjustFontFallback: false,
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f1b" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  applicationName: "Comy",
  title: {
    default: `${profile.shortName} (Comy) — MERN Stack Developer & UI/UX Designer`,
    template: `%s · ${profile.shortName} (Comy)`,
  },
  description: profile.bio,
  keywords: [
    "Ahmed",
    "Ahmed El-Shazly",
    "Ahmed Elshazly",
    "Ahmed Shazly",
    "Ahmed Mohamed El-Shazly",
    "أحمد الشاذلي",
    "Comy",
    "ImComy",
    "imcomy",
    "imcomy.vercel.app",
    "MERN Stack Developer",
    "Full-Stack Developer",
    "Frontend Developer",
    "UI/UX Designer",
    "Software Engineer",
    "React Developer",
    "Next.js Developer",
    "TypeScript",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Tailwind CSS",
    "Ismailia",
    "Egypt",
    "Suez Canal University",
    "StudySync",
    "Modaresy",
    "Mot7km",
    "SubAny",
    "Classic Cipher Tool",
    "Creativa Ismailia Hackathon",
  ],
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  category: "technology",
  alternates: {
    canonical: profile.siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    url: profile.siteUrl,
    siteName: `Comy · ${profile.shortName}`,
    title: `${profile.shortName} (Comy) — ${profile.role}`,
    description: profile.bio,
  },
  twitter: {
    card: "summary_large_image",
    creator: "@ImComy",
    title: `${profile.shortName} (Comy) — ${profile.role}`,
    description: profile.bio,
  },
};

const noFoucThemeScript = `
(function () {
  try {
    var stored = localStorage.getItem('imcomy-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  const jsonLd = buildPersonJsonLd();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${fraunces.variable} ${ibmPlexArabic.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFoucThemeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">
        <ReduxProvider>
          <LocaleProvider>
            <SiteLoader />
            <AutoScroll />
            <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-ui focus:bg-accent focus:px-3 focus:py-1.5 focus:text-sm focus:font-medium focus:text-accent-foreground"
          >
            Skip to content
          </a>

          <PageAtmosphere />
          <PixelCatFavicon />

          <Navbar />

          <main id="main-content" className="relative z-10 min-h-screen">
            {children}
          </main>

          <Footer />

          {/* Persistent ambient companions bar (bottom-right, unobtrusive) */}
          <aside
            aria-label="Ambient controls"
            className="fixed bottom-3 right-3 z-40 flex items-center gap-1.5 sm:bottom-4 sm:right-4"
          >
            <PixelCat />
            <SkyDebugMenu />
          </aside>
          </LocaleProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}

