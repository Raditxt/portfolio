import type { Tentang } from "./types";

export const tentang: Tentang = {
  id: "tentang",
  judul: "About",
  ringkasan:
    "Computer and Network Engineering student at Politeknik Negeri Ujung Pandang, on the software engineering track. I build web apps for everyday problems, starting with a cashier and stock system for my family's grocery store. Looking for a software internship where I can build things people use.",
  pendidikan: [
    {
      sekolah: "Politeknik Negeri Ujung Pandang",
      jurusan:
        "D4 (Bachelor of Applied Science) in Computer and Network Engineering, Department of Informatics and Computer Engineering",
      periode: "Sep 2023 – Aug 2027 (expected)",
      catatan: "GPA 3.79/4.00",
      logo: "/logo/pnup.png",
    },
    {
      sekolah: "SMK Telkom Makassar",
      jurusan: "Computer and Network Engineering",
      periode: "Jul 2020 – May 2023",
      logo: "/logo/smk-telkom-makassar.png",
    },
  ],
};
