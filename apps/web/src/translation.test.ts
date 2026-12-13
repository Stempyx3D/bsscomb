import { expect, test } from "vitest";
import { patterns, species } from "./editor";
import uk from "./uk.json";
test("every archived effect and gifted bonus has a Ukrainian description", () => {
  expect(patterns).toHaveLength(125);
  expect(species).toHaveLength(46);
  const labels: Record<string, string> = uk;
  const descriptions = [
    ...patterns.map((r) => r.effect),
    ...species.map((b) => b.bonus),
  ];
  expect(descriptions.filter((s) => !labels[s])).toEqual([]);
});
