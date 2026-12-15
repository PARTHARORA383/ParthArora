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

export const metadata: Metadata = {
  icons: {
    icon: "/favicon.svg",
  },
  title: "Task Board | Parth Arora",
  description: "Task board",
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
