import type { Metadata, Viewport } from "next";
import { Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";

// coss ui reads --font-sans, --font-heading and --font-mono.
// IBM Plex Sans Arabic covers Arabic and Latin, so it serves sans and heading.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const plexArabicHeading = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "عُدّة | UDDA",
  description:
    "أدوات يومية في مكان واحد: آلة حاسبة، نسب وخصومات، تحويل وحدات، حساب العمر، عدّاد كلمات ومؤقت.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased font-sans",
        plexArabic.variable,
        plexArabicHeading.variable,
        geistMono.variable,
      )}
    >
      <body className="relative min-h-full bg-background text-foreground">
        <Providers>
          <div className="isolate relative flex min-h-svh flex-col">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
