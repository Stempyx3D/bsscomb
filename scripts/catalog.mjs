import { hash } from "node:crypto";
import process from "node:process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import assert from "node:assert/strict";

const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const path = "materials/Honeycomb-Night.html";
const html = read(path);
const digest = hash("sha256", html);
assert.equal(
  digest,
  "48cb4abf448e9525c9cbe8350a4c30e72e000070a2fbc7173afc75c2f2cf4a96",
);

// Read literals only. Never evaluate the prototype or include its image arrays.
const [, codes, names, groups, blue, red] = html.match(
  /abc='([A-Za-z]+)', bees='([A-Za-z ]+)'.*?groups=\{([^}]+)\},blue='(\w+)',red='(\w+)'/,
);
const rarities = [...groups.matchAll(/(\w+):'(\w+)'/g)];
const bees = names.split(" ").map((name, i) => {
  const code = codes[i];
  const matches = rarities.filter(([, , members]) => members.includes(code));
  assert.equal(matches.length, 1);
  return {
    code,
    name,
    rarity: matches[0][1],
    color: blue.includes(code)
      ? "Blue"
      : red.includes(code)
        ? "Red"
        : "Colorless",
  };
});

// Frozen shape keys identify variants independently of titles and source ordering.
// Each shared family has an explicitly chosen representative.
const families = new Map([
  ["l02l00l11", "l03l12l10"],
  ["e00e11e22", "e02e11e20"],
]);
const combos = html
  .split("const data=`")[1]
  .split("`;")[0]
  .split("\n")
  .map((line) => {
    const [, shape, name, effect] = line.match(
      /^((?:[a-zA-Z]\d\d)+) ([^|]+)\|(.+)$/,
    );
    const parts = shape.match(/.../g);
    const cells = parts.map(([code, x, y]) => [
      code,
      Number(x) - Number(shape[1]),
      Number(shape[2]) - Number(y),
    ]);
    return {
      id: "variant-" + shape,
      familyId: "family-" + (families.get(shape) ?? shape),
      name,
      effect,
      cells,
    };
  });
assert.equal(bees.length, 46);
assert.equal(combos.length, 125);
function emit(file, content) {
  const target = "data/" + file + "/archive.json";
  if (process.argv.includes("--check"))
    assert.ok(read(target) === content, "Stale " + target);
  else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return hash("sha256", content);
}
const rows = (values) =>
  "[\n" + values.map((v) => "  " + JSON.stringify(v)).join(",\n") + "\n]\n";
const manifest = {
  schemaVersion: 1,
  revision: "archive-2026-12-12.1",
  engineRange: ">=0.1.0 <0.2.0",
  source: {
    path,
    sha256: digest,
    observed: "2026-12-12",
    author: null,
    gameUpdate: null,
    upstream: "https://hive-combos.netlify.app/",
    confidence: "archive-only",
    reuse: "unverified",
    reproduce: "corepack pnpm catalog",
  },
  sha256: {
    bees: emit("bees", rows(bees)),
    combinations: emit("combinations", rows(combos)),
  },
};
emit("manifests", JSON.stringify(manifest, null, 2) + "\n");
