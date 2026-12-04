import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import {
  APP_NAME,
  APP_HEADLINE,
  APP_SUBTITLE,
  LAUNCH_DISPLAY_DATE,
} from "@/lib/constants";
import { AuthProvider } from "@/lib/auth/auth-context";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { ThemeProvider } from "@/lib/theme/theme-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#02307D",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — ${APP_HEADLINE}`,
    template: `%s | ${APP_NAME}`,
  },
  description: `${APP_SUBTITLE} Launching ${LAUNCH_DISPLAY_DATE}.`,
  keywords: [
    "PulseID",
    "connected healthcare",
    "healthcare technology",
    "launch countdown",
    "medical innovation",
  ],
  authors: [{ name: "PulseID Team" }],
  openGraph: {
    title: `${APP_NAME} — ${APP_HEADLINE}`,
    description: `${APP_SUBTITLE} Launching ${LAUNCH_DISPLAY_DATE}.`,
    siteName: APP_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — ${APP_HEADLINE}`,
    description: `${APP_SUBTITLE} Launching ${LAUNCH_DISPLAY_DATE}.`,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('pulseid-theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}}catch(e){}})();`;

const LANG_INIT_SCRIPT = `(function(){try{var l=localStorage.getItem('pulseid-language');var lang=(l==='ar'||l==='en')?l:'en';var dir=lang==='ar'?'rtl':'ltr';document.documentElement.lang=lang;document.documentElement.dir=dir;document.documentElement.dataset.lang=lang;}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexSansArabic.variable} ${spaceGrotesk.variable} antialiased scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANG_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] font-sans selection:bg-[#078bde]/20 selection:text-[#078bde] transition-colors duration-200">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>{children}</AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
