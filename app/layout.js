import { Poppins } from "next/font/google";
import "./globals.css";
// Poppins : police du site institutionnel www.arpce.cg
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-poppins" });
export const metadata = { title: "Observatoire de veille stratégique · ARPCE", robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Veille ARPCE", statusBarStyle: "black-translucent" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#b73e33" };
export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
