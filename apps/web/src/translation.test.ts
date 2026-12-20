import { expect, test } from "vitest";
import { patterns, species } from "./editor";
import uk from "./uk.json";
import { beeProfiles, beeAbilityInfo } from "./rules";
test("every Test Realm effect and gifted bonus has a Ukrainian description", () => {
  expect(patterns).toHaveLength(204);
  expect(species).toHaveLength(46);
  const labels: Record<string, string> = uk;
  const descriptions = [
    ...patterns.map((r) => r.effect),
    ...species.map((b) => b.bonus),
  ];
  expect(descriptions.filter((s) => !labels[s])).toEqual([]);
});

test("every catalog bee has a profile and descriptions for its abilities", () => {
  for (const bee of species) {
    const profile = beeProfiles[bee.name];
    expect(profile, bee.name).toBeDefined();
    const [, , , , , , , tokens, passive] = profile!;
    for (const label of [...tokens.split(" · "), passive].filter(Boolean)) {
      expect(
        beeAbilityInfo[label.split(" (")[0]!.replace(/\+$/, "")],
        label,
      ).toBeTruthy();
    }
  }
});
