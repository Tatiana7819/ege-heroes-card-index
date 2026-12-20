import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["cyrillic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Картотека героев ЕГЭ по литературе — 28 произведений",
  description:
    "Методическое рабочее пространство для учеников: карточки героев по 7 критериям, карта топонимов, вставные эпизоды и отчёт учителю.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="bg-[#FBF9F5] text-[#1E1B18] font-sans antialiased selection:bg-[#7A2E34]/15 selection:text-[#7A2E34]">
        {children}
      </body>
    </html>
  );
}
