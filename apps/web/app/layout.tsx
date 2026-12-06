export const metadata = { title: "Q-EPOCH", description: "Post-quantum readiness for AI agents" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
