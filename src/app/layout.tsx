import type { Metadata } from "next";
import { Roboto_Flex, Roboto_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { profil } from "@/content";
import "@/styles/tokens.css";
import "@/styles/base.css";

const robotoFlex = Roboto_Flex({ subsets: ["latin"], axes: ["opsz"], variable: "--font-roboto-flex" });
const robotoMono = Roboto_Mono({ subsets: ["latin"], weight: "500", variable: "--font-roboto-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://raditxt.vercel.app"),
  title: "Raditxt",
  description:
    "Computer engineering student in Makassar, Indonesia, looking for a software engineering internship. Explore my projects, experience and certifications in a 3D room.",
  openGraph: {
    type: "website",
    siteName: "Raditxt",
    title: `${profil.nama} · Software engineer`,
    url: "/",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${robotoFlex.variable} ${robotoMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
