import type { Metadata, Viewport } from "next";
import { Courier_Prime, Libre_Baskerville, Tiro_Devanagari_Hindi } from "next/font/google";
import "./globals.css";

const hindi = Tiro_Devanagari_Hindi({ variable: "--font-hindi", subsets: ["devanagari", "latin"], weight: "400" });
const mono = Courier_Prime({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "700"] });
const serif = Libre_Baskerville({ variable: "--font-serif", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  // Share cards need absolute URLs. On Vercel the production domain is filled in automatically.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3007"),
  ),
  title: "Thaladarshan · Is it Thala?",
  description: "Type anything. For one minute, real maths tries to make it 7. Thala for a reason.",
};

export const viewport: Viewport = { themeColor: "#2d2620" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hindi.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
