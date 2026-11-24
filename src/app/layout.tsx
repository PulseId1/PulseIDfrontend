import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import {
  APP_NAME,
  APP_HEADLINE,
  APP_SUBTITLE,
  LAUNCH_DISPLAY_DATE,
} from "@/lib/constants";
import { AuthProvider } from "@/lib/auth/auth-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#07111F",
  colorScheme: "dark",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} antialiased scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-[#FBFEFF] text-slate-900 font-sans selection:bg-[#078bde]/20 selection:text-[#078bde]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
