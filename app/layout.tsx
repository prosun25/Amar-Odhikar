import type { Metadata } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { A11yProvider } from "@/components/A11yProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const bangla = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-bangla" });

export const metadata: Metadata = {
  title: "Amar Odhikar — আমার অধিকার | Know & Claim Your Rights",
  description:
    "Amar Odhikar helps marginalised people in Bangladesh discover social-protection benefits they are entitled to, report discrimination, and find free legal aid. Built for SDG 10.2.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bangla.variable}`}>
      <body className="min-h-screen font-sans">
        <A11yProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">
            Skip to content
          </a>
          <Navbar />
          <main id="main" className="min-h-[70vh]">{children}</main>
          <Footer />
        </A11yProvider>
      </body>
    </html>
  );
}
