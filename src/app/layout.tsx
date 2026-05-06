import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "GOB-PI | Grande Oriente do Brasil - Piauí",
    template: "%s | GOB-PI",
  },
  description:
    "Grande Oriente do Brasil - Piauí (GOEPI). Maçonaria Piauiense. Tradição, fraternidade e trabalho pelo progresso do Piauí.",
  keywords: [
    "maçonaria",
    "GOB-PI",
    "GOEPI",
    "Grande Oriente",
    "Piauí",
    "Teresina",
  ],
  openGraph: {
    title: "GOB-PI | Grande Oriente do Brasil - Piauí",
    description:
      "Maçonaria Piauiense. Tradição, fraternidade e trabalho pelo progresso do Piauí.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
