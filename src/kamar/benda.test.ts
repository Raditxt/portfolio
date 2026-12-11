import { expect, it } from "vitest";
import { sectionDariBenda } from "./benda";

it.each([
  ["jendela", "tentang"],
  ["petaEkspedisi", "pengalaman"],
  ["laptop", "project"],
  ["rakGrimoire", "skill"],
  ["hp", "kontak"],
] as const)("Benda %s membuka Section %s", (benda, section) => {
  expect(sectionDariBenda(benda)).toBe(section);
});
