// Einfache Begrenzung im Speicher: 5 Anfragen pro 10 Minuten und IP.
// Reicht für eine Instanz. Bei mehreren Instanzen einen gemeinsamen Speicher (z. B. Redis) nutzen.
const WINDOW = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, number[]>();

export function rateLimit(ip: string, now = Date.now()): boolean {
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  if (list.length >= MAX) { hits.set(ip, list); return false; }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW)) hits.delete(k);
  return true;
}

export function _resetRateLimit() { hits.clear(); }
