import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import ReduxProvider from "@/components/ReduxProvider";
import ThemeProvider from "@/components/ThemeProvider";
import AppLayout from "@/components/layout/AppLayout";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "RogeAchi | ওষুধ ও প্রেসক্রিপশন", template: "%s | RogeAchi" },
  applicationName: "RogeAchi",
  keywords: ["RogeAchi", "ওষুধ", "medicine Bangladesh", "allopathic", "homeopathic", "প্রেসক্রিপশন"],
  icons: { icon: "/app-icon.svg" },
  openGraph: { type: "website", siteName: "RogeAchi", locale: "bn_BD", title: "RogeAchi", description: "ওষুধের তথ্য খুঁজুন ও স্ক্যান করুন।" },
  appleWebApp: { capable: true, title: "RogeAchi" },
  description: "ওষুধের তথ্য, ডাক্তারের প্রেসক্রিপশন ও ফার্মেসি পরিচালনা।",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0f766e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <ReduxProvider>
          <ThemeProvider>
            <AppLayout>{children}</AppLayout>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
