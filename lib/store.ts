import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Anfrage } from "./validate";

/** Speicherort. Auf Vercel ist nur /tmp beschreibbar und flüchtig: dort ist die E-Mail der maßgebliche Kanal. */
export const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/hq-data" : path.join(process.cwd(), "data"));
const FILE = () => path.join(DATA_DIR, "anfragen.jsonl");
const MAILLOG = () => path.join(DATA_DIR, "mail-status.jsonl");

export interface Eintrag {
  ref: string;
  key: string;
  zeit: string;
  anfrage: Anfrage;
}

export function newRef(now = new Date()): string {
  const datum = now.toISOString().slice(0, 10).replace(/-/g, "");
  return `HQ-${datum}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function findByKey(key: string): Promise<Eintrag | null> {
  let txt: string;
  try { txt = await fs.readFile(FILE(), "utf8"); } catch { return null; }
  const lines = txt.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i]) continue;
    try { const e = JSON.parse(lines[i]) as Eintrag; if (e.key === key) return e; } catch { /* defekte Zeile überspringen */ }
  }
  return null;
}

export async function save(e: Eintrag): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.appendFile(FILE(), JSON.stringify(e) + "\n", { encoding: "utf8", mode: 0o600 });
}

export async function logMail(ref: string, status: "gesendet" | "fehlgeschlagen" | "vorschau", info = ""): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(MAILLOG(), JSON.stringify({ ref, status, info: info.slice(0, 300), zeit: new Date().toISOString() }) + "\n", "utf8");
  } catch { /* Statuslog darf die Anfrage nie scheitern lassen */ }
}

export async function writePreview(ref: string, text: string): Promise<string> {
  const dir = path.join(DATA_DIR, "mail-vorschau");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${ref}.txt`);
  await fs.writeFile(file, text, "utf8");
  return file;
}
