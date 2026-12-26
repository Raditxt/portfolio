import type { Skill } from "./types";

// Tanpa daftar skill: tech stack disebut di tiap project, tempat skill itu terbukti dipakai.
export const skill: Skill = {
  id: "skill",
  judul: "Certifications",
  penerbitSertifikasi: "Dicoding",
  sertifikasi: [
    { nama: "Deep Learning Fundamentals", bulan: "Nov 2026" },
    { nama: "Spec-Driven Development with Kiro", bulan: "Jun 2026" },
    { nama: "AWS Cloud and Generative AI Fundamentals", bulan: "Jun 2026" },
    { nama: "AI Fundamentals", bulan: "Nov 2025" },
    { nama: "Back-End Development with JavaScript for Beginners", bulan: "Jun 2025" },
    { nama: "JavaScript Programming Fundamentals", bulan: "Jun 2025" },
    { nama: "Prompt Engineering for Software Developers", bulan: "Jun 2025" },
    { nama: "Front-End Web Development for Beginners", bulan: "Dec 2024" },
  ],
};
