import type { Metadata, Viewport } from "next";
import AuthProvider from "@/components/AuthProvider";
import { ToastContainer } from "@/components/ui/Toast";
import InstallPwaPrompt from "@/components/pwa/InstallPrompt";
import "./globals.css";
import "@/styles/products.scss";

export const metadata: Metadata = {
  title: "HÔTELIX ERP",
  description: "ERP Hôtelier Premium – Exploitation Totale",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "HÔTELIX ERP",
  },
  icons: {
    icon: [
      { url: "/favicon.png" },
      { url: "/images/logos/logo.png", sizes: "192x192", type: "image/png" }
    ],
    apple: [
      { url: "/apple-touch-icon.png" },
      { url: "/images/logos/logo.png", sizes: "180x180", type: "image/png" }
    ],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#00d3fa",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body suppressHydrationWarning>
        <AuthProvider>
          {children}
          <ToastContainer />
          <InstallPwaPrompt />
        </AuthProvider>
      </body>
    </html>
  );
}
