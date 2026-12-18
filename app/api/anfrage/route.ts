import { NextResponse } from "next/server";
import { validate } from "@/lib/validate";
import { findByKey, newRef, save } from "@/lib/store";
import { notify } from "@/lib/mail";
import { rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KEY = /^[a-z0-9-]{8,64}$/i;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 32_000) return json({ ok: false, error: "Die Anfrage ist zu groß." }, 413);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ ok: false, error: "Ungültige Daten." }, 400); }

  // Honeypot: Bots füllen das versteckte Feld aus. Wir antworten unauffällig mit Erfolg.
  if (typeof body.website2 === "string" && body.website2.trim()) {
    return json({ ok: true, ref: newRef(), testmodus: false });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unbekannt";
  if (!rateLimit(ip)) return json({ ok: false, error: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an." }, 429);

  const key = typeof body.key === "string" && KEY.test(body.key) ? body.key : null;
  if (!key) return json({ ok: false, error: "Ungültige Anfrage-Kennung." }, 400);

  const v = validate(body);
  if (!v.ok) return json({ ok: false, errors: v.errors }, 422);

  // Doppelte Übertragung (z. B. erneuter Klick nach Zeitüberschreitung): gleiche Referenz zurückgeben.
  const prev = await findByKey(key).catch(() => null);
  if (prev) return json({ ok: true, ref: prev.ref, duplicate: true });

  const ref = newRef();
  const saved = await save({ ref, key, zeit: new Date().toISOString(), anfrage: v.anfrage }).then(() => true, () => false);
  const mail = await notify(v.anfrage, ref).catch(() => ({ status: "fehlgeschlagen" as const }));

  // Erfolg nur, wenn die Anfrage mindestens auf einem Weg sicher angekommen ist.
  // Auf Vercel ist der Dateispeicher flüchtig, dort zählt nur die versendete E-Mail.
  if (mail.status === "gesendet" || (saved && !process.env.VERCEL)) {
    return json({ ok: true, ref, testmodus: mail.status === "vorschau" });
  }
  return json({ ok: false, error: "Die Anfrage konnte gerade nicht übermittelt werden. Ihre Eingaben bleiben erhalten, bitte versuchen Sie es erneut." }, 503);
}

export function GET() {
  return json({ ok: false, error: "Nur POST." }, 405);
}
