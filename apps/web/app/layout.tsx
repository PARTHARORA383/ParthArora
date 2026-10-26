import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ExpandableLayout } from "@/components/expandable-navbar";
import { ThemeToggle } from "@/components/theme-toggle";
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
            <div className="min-h-screen flex justify-center ">
              <main className="w-full max-w-[40rem] px-6 py-16 ">
                <div className="">{children}</div>
                <ExpandableLayout className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-3xl border-0 z-50 bg-foreground dark:bg-muted3" />
              </main>
            </div>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
