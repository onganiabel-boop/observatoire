import "./globals.css";
export const metadata = { title: "Observatoire de veille stratégique · ARPCE", robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Veille ARPCE", statusBarStyle: "black-translucent" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#8e2f27" };
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
