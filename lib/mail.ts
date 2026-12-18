import nodemailer from "nodemailer";
import type { Anfrage } from "./validate";
import { summary } from "./validate";
import { logMail, writePreview } from "./store";

const FIRMA = "HQ Unternehmensdigitalisierung";

export function mailConfigured(env = process.env): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.MAIL_TO);
}

function transport() {
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function withRetry(fn: () => Promise<unknown>, tries = 3): Promise<void> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try { await fn(); return; } catch (e) { last = e; await new Promise(r => setTimeout(r, 400 * 2 ** i)); }
  }
  throw last;
}

export function confirmationText(a: Anfrage, ref: string): string {
  return [
    `Guten Tag ${a.data.name},`,
    "",
    `vielen Dank für Ihre Anfrage bei ${FIRMA}. Sie ist bei uns eingegangen (Referenz ${ref}).`,
    "Wir melden uns in der Regel innerhalb von zwei Werktagen.",
    "",
    "Diese Bestätigung wurde automatisch versendet und enthält aus Datenschutzgründen keine Inhalte Ihrer Anfrage.",
    "",
    FIRMA,
  ].join("\n");
}

export type MailErgebnis = { status: "gesendet" | "fehlgeschlagen" | "vorschau" };

/**
 * Benachrichtigt das Team und schickt optional eine kurze Bestätigung an die anfragende Person.
 * Ohne SMTP-Konfiguration wird eine Vorschau-Datei geschrieben (Testmodus).
 */
export async function notify(a: Anfrage, ref: string): Promise<MailErgebnis> {
  const subject = `Neue Anfrage ${ref} · ${a.mode === "angebot" ? "Angebot" : "Beratung"}`;
  const text = summary(a, ref);

  if (!mailConfigured()) {
    await writePreview(ref, `Betreff: ${subject}\n\n${text}`).catch(() => undefined);
    await logMail(ref, "vorschau");
    return { status: "vorschau" };
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
  const t = transport();
  try {
    await withRetry(() => t.sendMail({
      from: `"${FIRMA}" <${from}>`,
      to: process.env.MAIL_TO,
      replyTo: a.data.email || undefined,
      subject,
      text,
    }));
    await logMail(ref, "gesendet");
  } catch (e) {
    await logMail(ref, "fehlgeschlagen", e instanceof Error ? e.message : String(e));
    return { status: "fehlgeschlagen" };
  }

  if (a.data.weg === "email" && a.data.email && process.env.MAIL_CONFIRM !== "0") {
    try {
      await withRetry(() => t.sendMail({ from: `"${FIRMA}" <${from}>`, to: a.data.email, subject: `Ihre Anfrage ${ref} ist eingegangen`, text: confirmationText(a, ref) }), 2);
    } catch (e) {
      await logMail(ref, "fehlgeschlagen", "Bestätigung: " + (e instanceof Error ? e.message : String(e)));
    }
  }
  return { status: "gesendet" };
}
