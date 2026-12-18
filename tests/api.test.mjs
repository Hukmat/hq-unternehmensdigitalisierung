// Integrationstest gegen einen laufenden Server: BASE_URL=http://localhost:3000 npm test
// Ohne BASE_URL wird der Test übersprungen.
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL;
const url = BASE + "/api/anfrage";
const post = (body, ip = "10.0.0." + Math.floor(Math.random() * 250)) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) });
const key = () => "test-" + Math.random().toString(36).slice(2, 12);
const gueltig = (k = key()) => ({
  mode: "angebot", ids: ["24", "21", "4"], wd: false, key: k, website2: "",
  data: { name: "Erika Muster", weg: "telefon", telefon: "0521 123456", ds: true },
});

test("gültige Anfrage wird angenommen und kanonisiert", { skip: !BASE }, async () => {
  const r = await post(gueltig());
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(j.ok, true);
  assert.match(j.ref, /^HQ-\d{8}-[0-9A-F]{6}$/);
});

test("gleiche Kennung liefert dieselbe Referenz", { skip: !BASE }, async () => {
  const k = key();
  const a = await (await post(gueltig(k))).json();
  const b = await (await post(gueltig(k))).json();
  assert.equal(a.ref, b.ref);
  assert.equal(b.duplicate, true);
});

test("unbekannte Agenten-ID wird abgelehnt", { skip: !BASE }, async () => {
  const r = await post({ ...gueltig(), ids: ["24", "777"] });
  assert.equal(r.status, 422);
  assert.ok((await r.json()).errors.ids);
});

test("fehlende Pflichtfelder liefern Feldfehler", { skip: !BASE }, async () => {
  const r = await post({ mode: "beratung", ids: [], wd: false, key: key(), data: { weg: "email", email: "kaputt" } });
  const j = await r.json();
  assert.equal(r.status, 422);
  for (const f of ["name", "email", "nachricht", "ds"]) assert.ok(j.errors[f], f);
});

test("Honeypot wird still verworfen", { skip: !BASE }, async () => {
  const r = await post({ ...gueltig(), website2: "spam" });
  assert.equal(r.status, 200);
});

test("Ratenbegrenzung greift nach 5 Anfragen", { skip: !BASE }, async () => {
  const ip = "10.9.9." + Math.floor(Math.random() * 250);
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post(gueltig(), ip)).status);
  assert.deepEqual(codes.slice(0, 5), [200, 200, 200, 200, 200]);
  assert.equal(codes[5], 429);
});

test("GET ist nicht erlaubt", { skip: !BASE }, async () => {
  assert.equal((await fetch(url)).status, 405);
});
