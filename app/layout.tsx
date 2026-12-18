// Die Website selbst liegt als statische Seite in public/index.html (Rewrite von "/").
// Dieses Layout wird nur für Next.js-Routen wie robots.txt und Fehlerseiten gebraucht.
export const metadata = { title: "HQ Unternehmensdigitalisierung" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
