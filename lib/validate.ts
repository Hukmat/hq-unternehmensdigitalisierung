import { agent, canonicalId } from "./katalog";

export type Mode = "angebot" | "beratung";

export interface AnfrageDaten {
  name: string;
  firma: string;
  weg: "email" | "telefon";
  email: string;
  telefon: string;
  nachricht: string;
  rueckruf: string;
  systeme: string;
  umfang: string;
  start: string;
  budget: string;
  wdart: string;
  wdurl: string;
  wdziele: string;
  individuell: string;
}

export interface Anfrage {
  mode: Mode;
  ids: string[];
  wd: boolean;
  data: AnfrageDaten;
}

export type Ergebnis =
  | { ok: true; anfrage: Anfrage }
  | { ok: false; errors: Record<string, string> };

const LIMITS: Record<keyof AnfrageDaten, number> = {
  name: 120, firma: 160, weg: 10, email: 200, telefon: 40,
  nachricht: 4000, rueckruf: 120, systeme: 1000, umfang: 200, start: 120,
  budget: 120, wdart: 120, wdurl: 300, wdziele: 4000, individuell: 4000,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TEL = /^[+\d][\d\s/()-]{5,}$/;
const URL_RE = /^https?:\/\/[^\s]+\.[^\s]+/;

/** Entfernt Steuerzeichen (außer Zeilenumbruch und Tab) und kürzt auf das Limit. */
function clean(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function validate(body: unknown): Ergebnis {
  const errors: Record<string, string> = {};
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const raw = (b.data && typeof b.data === "object" ? b.data : {}) as Record<string, unknown>;

  const mode: Mode = b.mode === "beratung" ? "beratung" : "angebot";
  if (b.mode !== "angebot" && b.mode !== "beratung") errors.mode = "Unbekannte Anfrageart.";

  const rawIds = Array.isArray(b.ids) ? b.ids.slice(0, 120) : [];
  const ids: string[] = [];
  for (const r of rawIds) {
    const id = canonicalId(r);
    if (!id) { errors.ids = "Die Auswahl enthält unbekannte Leistungen."; continue; }
    if (!ids.includes(id)) ids.push(id);
  }
  ids.sort((x, y) => Number(x) - Number(y));
  const wd = b.wd === true;

  const d = {} as AnfrageDaten;
  (Object.keys(LIMITS) as (keyof AnfrageDaten)[]).forEach(k => {
    (d as unknown as Record<string, string>)[k] = clean(raw[k], LIMITS[k]);
  });
  d.weg = d.weg === "email" ? "email" : "telefon";

  if (d.name.length < 2) errors.name = "Bitte geben Sie Ihren Namen an.";
  if (d.weg === "email" && !EMAIL.test(d.email)) errors.email = "Bitte geben Sie eine gültige E-Mail-Adresse an.";
  if (d.email && d.weg !== "email" && !EMAIL.test(d.email)) errors.email = "Diese E-Mail-Adresse scheint unvollständig.";
  if (d.weg === "telefon" && !TEL.test(d.telefon)) errors.telefon = "Bitte geben Sie eine Rückrufnummer an.";
  if (mode === "beratung" && d.nachricht.length < 5) errors.nachricht = "Beschreiben Sie kurz, was Sie vereinfachen möchten.";
  if (mode === "angebot" && !ids.length && !wd && d.individuell.length < 5) errors.individuell = "Beschreiben Sie Ihr Projekt oder wählen Sie Leistungen aus.";
  if (d.wdurl && !URL_RE.test(d.wdurl)) errors.wdurl = "Bitte mit https:// angeben oder leer lassen.";
  if (raw.ds !== true) errors.ds = "Bitte bestätigen Sie die Datenschutzhinweise.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, anfrage: { mode, ids, wd, data: d } };
}

/** Klartext der Anfrage für die interne Benachrichtigung. */
export function summary(a: Anfrage, ref: string): string {
  const d = a.data;
  const L: string[] = [`Referenz: ${ref}`, `Anfrageart: ${a.mode === "angebot" ? "Angebot anfordern" : "Beratung anfragen"}`];
  if (a.ids.length || a.wd) {
    L.push("", `Gewählte Leistungen (${a.ids.length + (a.wd ? 1 : 0)}):`);
    if (a.wd) L.push("  · Webdesign");
    a.ids.forEach(id => { const x = agent(id)!; L.push(`  · Nr. ${id} ${x.name} (${x.bereich})`); });
  }
  if (a.mode === "angebot") {
    if (a.wd) L.push("", "Webdesign-Briefing:", `  Art: ${d.wdart || "noch offen"}`, `  Bestehende Website: ${d.wdurl || "keine Angabe"}`, `  Ziele/Umfang: ${d.wdziele || "keine Angabe"}`);
    if (!a.ids.length && !a.wd) L.push("", "Individuelles Projekt:", d.individuell);
    L.push("", `Vorhandene Systeme: ${d.systeme || "keine Angabe"}`, `Umfang: ${d.umfang || "keine Angabe"}`, `Wunschstart: ${d.start || "keine Angabe"}`, `Budget: ${d.budget || "keine Angabe"}`);
  } else {
    L.push("", "Was vereinfacht werden soll:", d.nachricht, `Rückrufzeit: ${d.rueckruf || "egal"}`);
  }
  L.push("", `Name: ${d.name}`, `Firma: ${d.firma || "keine Angabe"}`, `Kontaktweg: ${d.weg === "email" ? "E-Mail" : "Rückruf"}`);
  if (d.email) L.push(`E-Mail: ${d.email}`);
  if (d.telefon) L.push(`Telefon: ${d.telefon}`);
  return L.join("\n");
}
