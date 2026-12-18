import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SupportChatWidget } from "@/components/support/SupportChatWidget";
import { getSiteSettings } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth/session";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Jaise Ho — Style, in every size | Inclusive Fashion Pakistan",
    template: "%s | Jaise Ho",
  },
  description:
    "Affordable, trend-led, size-inclusive Western and Festive fashion for women and men in Pakistan. Transparent measurements from 23 inches chest onwards and Cash on Delivery.",
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Jaise Ho",
    title: "Jaise Ho — Style, in every size",
    description:
      "Trend-led, size-inclusive Western and Festive fashion in Pakistan with honest PKR pricing.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const user = await getCurrentUser();

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${dmSans.variable} ${playfair.variable}`}>
      <head>
        <link rel="preconnect" href="https://images.higgs.ai" />
      </head>
      <body suppressHydrationWarning className="min-h-screen bg-[var(--color-ivory)] text-[var(--color-charcoal)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-plum)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <SiteHeader
          announcement={settings.announcement}
          user={
            user
              ? { id: user.id, full_name: user.full_name, role: user.role }
              : null
          }
        />

        <main id="main-content" className="min-h-[70vh]">
          {children}
        </main>

        <SiteFooter contact={settings.contact} />
        <SupportChatWidget />
      </body>
    </html>
  );
}
