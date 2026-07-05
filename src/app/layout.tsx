import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Manrope, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";

const display = Manrope({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Fauction — Bid it. Win it. No money lost.",
  description:
    "A play-money auction house. Every account starts with $10,000 in fake balance — list what you'd sell, bid on what you want, and see if the idea has legs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#e8a33d",
          colorBackground: "#16181d",
          colorText: "#f2f1ed",
          colorInputBackground: "#1f2128",
          colorInputText: "#f2f1ed",
        },
      }}
    >
      <html lang="en" className="dark">
        <body className={`${display.variable} ${body.variable} ${mono.variable} font-body bg-ink-950 text-paper antialiased`}>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <footer className="border-t border-ink-border py-10 text-center text-sm text-paper-dim">
            Fauction is a play-money prototype. No real payments, ever.
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
