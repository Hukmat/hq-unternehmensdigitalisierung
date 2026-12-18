// Prüft die Katalogdaten der Website: 100 Agenten, 10 Bereiche, gültige Büroarten.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["config.js", "data-raw.js", "data-examples.js", "data.js"]) {
  vm.runInContext(readFileSync(new URL(`../public/js/${f}`, import.meta.url), "utf8"), ctx);
}
const H = ctx.window.HQ;

test("100 Agenten mit eindeutigen Slugs", () => {
  assert.equal(H.AGENTEN.length, 100);
  assert.equal(new Set(H.AGENTEN.map(a => a.slug)).size, 100);
});

test("10 Bereiche mit je 10 Agenten", () => {
  const n = {};
  H.AGENTEN.forEach(a => { n[a.bereich] = (n[a.bereich] || 0) + 1; });
  assert.equal(Object.keys(n).length, 10);
  Object.values(n).forEach(v => assert.equal(v, 10));
});

test("jede Büroart verweist auf gültige Agenten", () => {
  assert.equal(H.BUEROARTEN.length, 30);
  H.BUEROARTEN.forEach(b => b.ids.forEach(id => assert.ok(H.byId[id], `${b.name}: ${id}`)));
});

test("Suche findet Synonyme", () => {
  assert.equal(H.suche("Offerte")[0].id, "24");
});

test("Server-Katalog stimmt mit der Website überein", () => {
  const ts = readFileSync(new URL("../lib/katalog.ts", import.meta.url), "utf8");
  const ids = [...ts.matchAll(/^\s+\["(\d+)", "([^"]+)"/gm)].map(m => m[1] + ":" + m[2]);
  assert.deepEqual(ids, Array.from(H.AGENTEN, a => a.id + ":" + a.name));
});
