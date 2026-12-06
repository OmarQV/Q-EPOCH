import "./globals.css";

export const metadata = { title: "Q-EPOCH · post-quantum readiness for AI agents", description: "Open protocol that measures, migrates and enforces post-quantum readiness for AI agents.", icons: { icon: "/logo.png" } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
