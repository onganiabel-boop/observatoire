import { Inter } from "next/font/google";
import "./globals.css";
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
export const metadata = { title: "Observatoire de veille stratégique · ARPCE", robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Veille ARPCE", statusBarStyle: "black-translucent" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#8e2f27" };
export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
