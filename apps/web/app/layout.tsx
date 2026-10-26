import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PageShell } from "@/components/page-shell";
import QueryProvider from "@/lib/axios/query/query-provider";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  icons: {
    icon: "/favicon.svg",
  },
  title: "Parth Arora | Frontend Developer",
  description: "Frontend Developer",
  openGraph: {
    title: "Parth Arora — Frontend Developer",
    images: "/og-image.png",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans  `}
      >
        <QueryProvider>
          <ThemeProvider>
            <PageShell>{children}</PageShell>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
