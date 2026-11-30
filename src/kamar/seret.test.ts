import { expect, it } from "vitest";
import { adalahSeret } from "./seret";

it("pindah 7 px adalah seret", () => {
  expect(adalahSeret([100, 100], [107, 100])).toBe(true);
});

it("tepat 6 px masih klik", () => {
  expect(adalahSeret([100, 100], [100, 94])).toBe(false);
});

it("jarak diukur miring, bukan per sumbu: (5, 5) adalah seret", () => {
  expect(adalahSeret([100, 100], [105, 105])).toBe(true);
});
