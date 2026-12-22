import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "ui/theme-provider";
import QueryProvider from "@/lib/axios/query/query-provider";
import { AppToaster } from "@/components/task/toaster";
import { PageLoadStatus } from "@/components/task/page-load-status";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tasks.partharora.in";
const siteTitle = "Taskboard";
const siteDescription =
  "Keep your team's work organized in one place. Create boards, manage tasks and subtasks, set deadlines, and collaborate with teammates in real time.";

// The share image comes from app/opengraph-image.png and app/twitter-image.png (Next adds those tags itself).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteTitle} | Plan your work, stay in sync`,
    template: `%s | ${siteTitle}`,
  },
  description: siteDescription,
  applicationName: siteTitle,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    siteName: siteTitle,
    title: `${siteTitle} | Plan your work, stay in sync`,
    description: siteDescription,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteTitle} | Plan your work, stay in sync`,
    description: siteDescription,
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <QueryProvider>
          <ThemeProvider>
            {children}
            <AppToaster />
            <PageLoadStatus />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
