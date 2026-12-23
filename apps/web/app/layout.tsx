import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "ui/theme-provider";
import { PageShell } from "@/components/page-shell";
// Inter for everything, headings included. Geist Mono stays for code.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Full-stack AI engineer shipping polished MVPs under a week.";

// The tab icon and share image come from app/icon.tsx, app/apple-icon.tsx and
// app/opengraph-image.tsx; metadataBase makes their URLs absolute for link previews.
export const metadata: Metadata = {
  metadataBase: new URL("https://partharora.in"),
  title: "Parth Arora | Frontend Developer",
  description: DESCRIPTION,
  openGraph: {
    title: "Parth Arora",
    description: DESCRIPTION,
    url: "/",
    siteName: "Parth Arora",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Parth Arora",
    description: DESCRIPTION,
    creator: "@partharora9128",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <ThemeProvider>
          <PageShell>{children}</PageShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
