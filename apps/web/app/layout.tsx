import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LangProvider } from "../lib/i18n";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata = {
  title: "Q-EPOCH · post-quantum readiness for AI agents",
  description: "Open protocol that measures, migrates and enforces post-quantum readiness for AI agents.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
