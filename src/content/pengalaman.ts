import type { Pengalaman } from "./types";

// Freelance belum masuk: belum ada order dibayar (per 10 Nov 2026).
export const pengalaman: Pengalaman = {
  id: "pengalaman",
  judul: "Experience",
  daftar: [
    {
      peran: "Research Intern",
      organisasi: "Center for Applied ICT Research (CAIR), PNUP",
      periode: "Aug – Dec 2026",
      lokasi: "Makassar",
      deskripsi:
        "Building Orange3-Zest, an open-source add-on that lets people use research models in Orange Data Mining without coding. Implemented PCA from scratch in NumPy and checked that its results match Orange's built-in version.",
      logo: "/logo/pnup.png",
    },
    {
      peran: "AI Engineer Cohort",
      organisasi: "Asah led by Dicoding",
      periode: "Aug 2026 – present",
      lokasi: "Remote",
      deskripsi:
        "Selected for an intensive program in machine learning, deep learning, and AI application development. Worked on the AI features of Sanedu, a team capstone that recommends college majors from interest and aptitude tests.",
      logo: "/logo/asah.png",
    },
    {
      peran: "Junior Web Developer (Intern)",
      organisasi: "Metrotech Digital Asia",
      periode: "Mar – Jun 2022",
      lokasi: "Makassar",
      deskripsi:
        "Handled the front-end in a small team: responsive pages and components for the blog of others.ts, a media project on Instagram, using React and Tailwind CSS.",
      logo: "/logo/metrotech.png",
    },
  ],
};
