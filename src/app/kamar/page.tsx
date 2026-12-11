import type { Metadata } from "next";
import { KamarMuat } from "@/components/Kamar/KamarMuat";

// Sementara, sampai issue 10 memindahkan Kamar ke `/`.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function HalamanKamar() {
  return <KamarMuat />;
}
