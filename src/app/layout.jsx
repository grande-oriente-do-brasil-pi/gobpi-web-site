import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { img } from "@/lib/images";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: {
    default: "GOB-PI | Grande Oriente do Brasil - Piauí",
    template: "%s | GOB-PI",
  },
  description:
    "Grande Oriente do Brasil - Piauí (GOB-PI). Maçonaria Piauiense. Tradição, fraternidade e trabalho pelo progresso do Piauí.",
  keywords: [
    "maçonaria",
    "GOB-PI",
    "GOB-PI",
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
  icons: {
    icon: img("favicon.jpg"),
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
