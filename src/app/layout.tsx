import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  metadataBase: new URL('https://modern-csv-viewer.vercel.app'),
  title: "Modern CSV Viewer | The Fastest Online CSV & Excel Viewer",
  description: "Open, view, filter, and analyze large CSV and Excel files instantly in your browser. 100% Private, no server uploads. The best tool for local spreadsheet analysis.",
  keywords: [
    "Modern CSV Viewer", "CSV Viewer", "Excel Viewer", "Online CSV Editor", "Free Online Excel Viewer",
    "CSV to Excel Converter", "Data Analysis Tool", "Large CSV Viewer",
    "Filter CSV Online", "No Upload CSV Viewer", "Secure Data Analysis",
    "JSON Viewer", "Big Data", "Google Sheets alternative", "Privacy-focused CSV Reader"
  ],
  openGraph: {
    title: "Modern CSV Viewer | The Fastest Online CSV & Excel Viewer",
    description: "Open, view, filter, and analyze large CSV and Excel files instantly and securely in your browser. 100% private with local client-side processing.",
    url: "https://modern-csv-viewer.vercel.app",
    siteName: "Modern CSV Viewer",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Modern CSV Viewer - The Fast & Private Spreadsheet Viewer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Modern CSV Viewer | The Fastest Online CSV & Excel Viewer",
    description: "Open, view, filter, and analyze large CSV and Excel files instantly and securely in your browser. 100% private with local client-side processing.",
    images: ["/og-image.png"],
    creator: "@juniorrumiche",
  },
  verification: {
    google: "0vDxt0U570AAai5uQjBWLTmgrNOM_5RQn8NVDq3ZcIE",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-right" richColors />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebApplication",
                "name": "Modern CSV Viewer",
                "alternateName": "Modern CSV",
                "url": "https://modern-csv-viewer.vercel.app",
                "applicationCategory": "BusinessApplication, DeveloperApplication, UtilityApplication",
                "operatingSystem": "All",
                "browserRequirements": "Requires JavaScript. Requires HTML5.",
                "offers": {
                  "@type": "Offer",
                  "price": "0",
                  "priceCurrency": "USD"
                },
                "description": "The professional CSV & Excel Viewer that runs entirely in your browser. Edit, filter, and export millions of cells instantly with 100% privacy.",
                "creator": {
                  "@type": "Person",
                  "name": "Junior Rumiche",
                  "url": "https://github.com/junior-rumiche"
                }
              })
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
