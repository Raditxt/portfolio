import type { Project } from "./types";

export const project: Project = {
  id: "project",
  judul: "Projects",
  daftar: [
    {
      nama: "Waregos",
      status: "in-use",
      deskripsi:
        "A point-of-sale and stock system for my family's grocery store, already in use there while I keep building it. It covers sales (cash, QRIS, and store credit), restocking, expiry dates per batch, and daily cash closing, so expired stock, items that never sell, and cash discrepancies don't go unnoticed.",
      stack: ["Next.js", "Fastify", "Prisma", "PostgreSQL", "Turborepo", "Docker"],
      repo: { label: "github.com/Raditxt/waregos", href: "https://github.com/Raditxt/waregos" },
    },
    {
      nama: "TahuHak",
      status: "in-development",
      deskripsi:
        "A free web app that helps Indonesians find the laws behind everyday problems and read them in plain language, starting with layoffs and severance pay. Answers are assembled from verified articles instead of AI-generated text. Three regulations are ingested so far.",
      stack: ["TypeScript", "Next.js", "Node.js", "PostgreSQL", "Drizzle", "Vitest"],
      repo: { label: "github.com/Raditxt/TahuHak", href: "https://github.com/Raditxt/TahuHak" },
    },
    {
      nama: "Finance Tracker",
      status: "in-development",
      deskripsi:
        "A personal finance tracker with its own REST API: transactions, custom categories, and a monthly dashboard with savings rate.",
      stack: ["TypeScript", "Svelte 5", "Bun", "Hono", "SQLite"],
      repo: {
        label: "github.com/Raditxt/finance-app",
        href: "https://github.com/Raditxt/finance-app",
      },
    },
  ],
};
