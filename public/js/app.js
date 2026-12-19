/* HQ Unternehmensdigitalisierung · Phase 1 · App */
{
const C = window.HQ_CONFIG, H = window.HQ, A = H.AGENTEN;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mqRM = matchMedia("(prefers-reduced-motion: reduce)");
let RM = mqRM.matches;
const FINE = matchMedia("(pointer: fine)").matches;
const hasG = typeof gsap !== "undefined";
if (hasG && typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.toggle("rm", RM);
const ALT = { hero: "Ruhiger Büroarbeitsplatz aus Eichenholz im Abendlicht", webdesign: "Hände ordnen gedruckte Website-Entwürfe neben einem Smartphone", empfang: "Headset auf einem Metallständer am Empfangstresen", postfach: "Briefablagen mit sortierten Umschlägen", vertrieb: "Pflastersteinmuster und Bauplan auf einem Holztisch", dokumente: "Archivregal mit Ordnern und Dokumentenscanner", finanzen: "Belege, Taschenrechner und Füller auf dem Schreibtisch", personal: "Vorbereiteter Arbeitsplatz für den ersten Arbeitstag", einkauf: "Lagergang mit Regalen und Kartons", projekte: "Planungswand mit Karten im Besprechungsraum", marketing: "Plakatandrucke und Farbmuster auf einem Tisch", it: "Kleiner Serverschrank und Laptop im Büro" };
const img = (n, cls = "", eager) => `<img class="ph ${cls}" src="media/${n}.webp" alt="${esc(ALT[n])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const ARR = '<span class="arr" aria-hidden="true">→</span>';
const CK = '<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICO = {
  prev: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  next: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  pause: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  play: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor"/></svg>',
  x: '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M14 14l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

/* ---------- Smooth scroll ---------- */
let lenis = null;
function initLenis() {
  if (RM || typeof Lenis === "undefined" || !hasG) return;
  lenis = new Lenis({ lerp: .11, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis && lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function scrollToY(y, immediate) {
  if (lenis) lenis.scrollTo(y, { immediate: !!immediate, force: true, duration: 1.1 });
  else window.scrollTo({ top: y, behavior: immediate || RM ? "auto" : "smooth" });
}
function scrollToEl(el, immediate) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 80;
  scrollToY(y, immediate);
}

/* ---------- Auswahl (nur IDs + Webdesign-Schalter, mit Ablauf und Version) ---------- */
const KEY = "hq-auswahl";
const sel = { ids: [], wd: false };
try {
  const d = JSON.parse(localStorage.getItem(KEY) || "null");
  if (d && d.v === C.auswahlVersion && d.exp > Date.now()) {
    sel.ids = (d.ids || []).filter(id => H.byId[id]);
    sel.wd = !!d.wd;
  }
} catch (e) { }
function saveSel() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: C.auswahlVersion, exp: Date.now() + C.auswahlSpeicherTage * 864e5, ids: sel.ids, wd: sel.wd })); } catch (e) { }
  syncSel();
}
const sortIds = ids => ids.slice().sort((a, b) => +a - +b);
function addIds(ids, srcEl) {
  const fresh = ids.filter(id => H.byId[id] && !sel.ids.includes(id));
  if (!fresh.length) { toast(ids.length > 1 ? "Bereits in Ihrer Auswahl" : `Nr. ${ids[0]} ist bereits ausgewählt`); return; }
  sel.ids = sortIds([...sel.ids, ...fresh]);
  saveSel();
  fly(srcEl);
  toast(fresh.length === 1 ? `Nr. ${fresh[0]} · ${H.byId[fresh[0]].name} hinzugefügt` : `${fresh.length} Agenten hinzugefügt: ${fresh.join(", ")}`);
}
function removeId(id) {
  sel.ids = sel.ids.filter(x => x !== id); saveSel();
  toast(`Nr. ${id} entfernt`, "Rückgängig", () => { sel.ids = sortIds([...sel.ids, id]); saveSel(); });
}
function toggleId(id, el) { sel.ids.includes(id) ? removeId(id) : addIds([id], el); }
function setWd(on, el) {
  sel.wd = on; saveSel();
  if (on) { fly(el); toast("Webdesign zur Auswahl hinzugefügt"); } else toast("Webdesign entfernt");
}
function syncSel() {
  const n = sel.ids.length + (sel.wd ? 1 : 0);
  const cnt = $("#selcnt");
  if (cnt.textContent !== String(n)) {
    cnt.textContent = n; $("#mbarCnt").textContent = n;
    const b = $("#selbtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  }
  document.documentElement.classList.toggle("has-sel", n > 0);
  document.body.classList.toggle("has-bar", n > 0 && innerWidth <= 760);
  $$("[data-pick]").forEach(b => {
    const on = sel.ids.includes(b.dataset.pick);
    b.setAttribute("aria-pressed", on);
    const t = b.querySelector(".t"); if (t) t.textContent = on ? "Ausgewählt" : (b.dataset.lbl || "Auswählen");
    const card = b.closest(".card"); if (card) card.classList.toggle("sel", on);
  });
  $$("[data-wd-toggle]").forEach(b => { b.setAttribute("aria-checked", sel.wd); b.setAttribute("aria-pressed", sel.wd); });
  if ($("#drawer").classList.contains("on")) renderDrawer();
  if (route.name === "anfrage") renderPicked();
}
function fly(src) {
  if (RM || !src || !hasG) return;
  const target = innerWidth <= 760 && $("#mbar").offsetParent ? $("#mbarSel") : $("#selbtn .cnt");
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
  const d = document.createElement("div"); d.className = "fly"; document.body.appendChild(d);
  const x0 = a.left + a.width / 2 - 7, y0 = a.top + a.height / 2 - 7, x1 = b.left + b.width / 2 - 7, y1 = b.top + b.height / 2 - 7;
  gsap.set(d, { x: x0, y: y0 });
  const tl = gsap.timeline({ onComplete: () => d.remove() });
  tl.to(d, { x: x1, duration: .7, ease: "power2.inOut" }, 0)
    .to(d, { y: Math.min(y0, y1) - 120, duration: .35, ease: "power2.out" }, 0)
    .to(d, { y: y1, duration: .35, ease: "power2.in" }, .35)
    .to(d, { scale: .3, opacity: 0, duration: .15 }, .62);
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg, actLabel, act) {
  const t = $("#toast"); $("#toastMsg").textContent = msg;
  $$("button", t).forEach(b => b.remove());
  if (actLabel) {
    const b = document.createElement("button"); b.textContent = actLabel;
    b.addEventListener("click", () => { act(); t.classList.remove("on"); }); t.appendChild(b);
  }
  t.classList.add("on"); clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("on"), actLabel ? 6000 : 2600);
}

/* ---------- Drawer ---------- */
let lastFocus = null;
function openDrawer() {
  lastFocus = document.activeElement;
  renderDrawer();
  const d = $("#drawer"); d.classList.add("on"); d.setAttribute("aria-hidden", "false"); $("#scrim").classList.add("on");
  lenis && lenis.stop();
  setTimeout(() => $("#drawerClose").focus(), 50);
}
function closeDrawer() {
  const d = $("#drawer"); if (!d.classList.contains("on")) return;
  d.classList.remove("on"); d.setAttribute("aria-hidden", "true"); $("#scrim").classList.remove("on");
  lenis && lenis.start();
  lastFocus && lastFocus.focus && lastFocus.focus();
}
function renderDrawer() {
  const body = $("#drawerBody"), foot = $("#drawerFoot");
  const groups = {};
  sel.ids.forEach(id => { const a = H.byId[id]; (groups[a.bereich] = groups[a.bereich] || []).push(a); });
  body.innerHTML = `
    <div class="wdrow"><span><b>Webdesign</b><small>Neue Website, Relaunch oder Landingpage</small></span>
      <button class="switch" role="switch" aria-checked="${sel.wd}" data-wd-toggle aria-label="Webdesign in die Auswahl aufnehmen"></button></div>
    ${sel.ids.length ? Object.entries(groups).map(([g, list]) => `<p class="grpt">${esc(g)}</p>` + list.map(a => `
      <div class="sitem"><span class="no num">${a.id}</span><a href="#agent-${a.slug}">${esc(a.name)}</a>
      <button data-rm="${a.id}" aria-label="Nr. ${a.id} ${esc(a.name)} entfernen">${ICO.x}</button></div>`).join("")).join("")
      : `<div class="dempty"><p>Noch keine KI-Agenten ausgewählt.</p><a class="tlink" href="#ki-agenten">Katalog durchsuchen</a></div>`}`;
  const n = sel.ids.length + (sel.wd ? 1 : 0);
  foot.innerHTML = `
    <a class="btn cobalt" href="#anfrage" data-mode="angebot">Angebot anfordern${ARR}</a>
    <a class="btn ghost" href="#anfrage" data-mode="beratung">Beratung anfragen</a>
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
      <a class="tlink" href="#ki-agenten">Weiter stöbern</a>
      ${n ? '<button class="btn ghost sm" id="clearSel">Auswahl leeren</button>' : ""}
    </div>`;
}
function bindDrawer() {
  $("#selbtn").addEventListener("click", openDrawer);
  $("#mbarSel").addEventListener("click", openDrawer);
  $("#drawerClose").addEventListener("click", closeDrawer);
  $("#scrim").addEventListener("click", closeDrawer);
  $("#drawer").addEventListener("click", e => {
    const rm = e.target.closest("[data-rm]"); if (rm) { removeId(rm.dataset.rm); return; }
    if (e.target.closest("#clearSel")) {
      const prev = { ids: sel.ids.slice(), wd: sel.wd };
      sel.ids = []; sel.wd = false; saveSel();
      toast("Auswahl geleert", "Rückgängig", () => { sel.ids = prev.ids; sel.wd = prev.wd; saveSel(); });
      return;
    }
    if (e.target.closest("a")) closeDrawer();
  });
  document.addEventListener("keydown", e => {
    const d = $("#drawer");
    if (!d.classList.contains("on")) return;
    if (e.key === "Escape") { closeDrawer(); return; }
    if (e.key === "Tab") {
      const f = $$("a,button,input,select,textarea", d).filter(x => !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
}

/* ---------- Globale Klicks ---------- */
document.addEventListener("click", e => {
  const p = e.target.closest("[data-pick]"); if (p) { e.preventDefault(); toggleId(p.dataset.pick, p); return; }
  const g = e.target.closest("[data-add]"); if (g) { e.preventDefault(); addIds(g.dataset.add.split(","), g); return; }
  const w = e.target.closest("[data-wd-toggle]"); if (w) { e.preventDefault(); setWd(!sel.wd, w); return; }
  const wa = e.target.closest("[data-wd-add]"); if (wa) { if (!sel.wd) setWd(true, wa); }
  const m = e.target.closest("[data-mode]"); if (m) anfrage.mode = m.dataset.mode;
  const pre = e.target.closest("[data-preset]");
  if (pre) { const [label, ids] = pre.dataset.preset.split("|"); Object.assign(cat, { preset: { label, ids: ids.split(",") }, q: "", area: "", branche: "", mine: false, page: 1 }); catScroll = 0; }
  const vt = e.target.closest("[data-vt]"); if (vt) vtSource = vt.closest(".card") || vt;
  const a = e.target.closest('a[href^="#"]');
  if (a && !a.hasAttribute("data-skip")) {
    const h = a.getAttribute("href").slice(1);
    $("#nav").classList.remove("open"); $("#menubtn").setAttribute("aria-expanded", "false");
    if (h === route.raw && SECTION_ROUTES.includes(h)) { e.preventDefault(); scrollToEl(document.getElementById("s-" + h)); }
  }
});

/* ---------- Router ---------- */
const SECTION_ROUTES = ["webdesign", "branchen", "ablauf"];
let route = { name: "", raw: "" };
const scrollMem = {};
let catScroll = 0;
let vtSource = null;
let cleanups = [];
let ctx = null;
function parse() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === "start" || h === "main") return { name: "home", raw: h || "start" };
  if (SECTION_ROUTES.includes(h)) return { name: "home", raw: h, section: h };
  if (h === "ki-agenten") return { name: "katalog", raw: h };
  if (h.startsWith("agent-") && H.bySlug[h.slice(6)]) return { name: "detail", raw: h, agent: H.bySlug[h.slice(6)] };
  if (["anfrage", "kontakt", "impressum", "datenschutz"].includes(h)) return { name: h, raw: h };
  return { name: "home", raw: "start" };
}
function teardown() {
  cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = [];
  if (ctx) { ctx.revert(); ctx = null; }
  if (hasG && typeof ScrollTrigger !== "undefined") ScrollTrigger.getAll().forEach(t => t.kill());
}
function navigate() {
  const next = parse();
  // Startseite: Abschnittsrouten nur scrollen, nicht neu aufbauen
  if (route.name === "home" && next.name === "home") {
    route = next;
    if (next.section) scrollToEl(document.getElementById("s-" + next.section)); else scrollToY(0);
    markNav(); return;
  }
  if (route.name === "katalog") catScroll = window.scrollY;
  const run = () => { render(next); };
  const src = vtSource; vtSource = null;
  if (document.startViewTransition && !RM) {
    if (src && next.name === "detail") {
      const no = src.querySelector(".no"), t = src.querySelector("h3"), gl = src.querySelector(".gl");
      if (no) no.style.viewTransitionName = "vt-no"; if (t) t.style.viewTransitionName = "vt-title"; if (gl) gl.style.viewTransitionName = "vt-gl";
    }
    document.startViewTransition(run);
  } else run();
}
function markNav() {
  $$("#nav a").forEach(a => {
    const h = a.getAttribute("href").slice(1);
    const on = h === route.raw || (h === "ki-agenten" && route.name === "detail");
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
}
function render(r) {
  teardown();
  route = r;
  const main = $("#main");
  const titles = { katalog: "100 KI-Agenten", anfrage: "Anfrage", kontakt: "Kontakt", impressum: "Impressum", datenschutz: "Datenschutz" };
  if (r.name === "home") { main.innerHTML = homeHTML(); }
  else if (r.name === "katalog") { main.innerHTML = catHTML(); }
  else if (r.name === "detail") { main.innerHTML = detailHTML(r.agent); }
  else if (r.name === "anfrage") { main.innerHTML = anfrageHTML(); }
  else if (r.name === "kontakt") { main.innerHTML = kontaktHTML(); }
  else { main.innerHTML = legalHTML(r.name); }
  document.title = (r.name === "detail" ? `Nr. ${r.agent.id} ${r.agent.name} · KI-Agent` : titles[r.name] || "Websites und KI-Agenten") + " · " + C.firma;
  markNav(); syncSel();
  if (hasG) ctx = gsap.context(() => { });
  const init = { home: initHome, katalog: initCat, detail: initDetail, anfrage: initAnfrage }[r.name];
  init && ctx ? ctx.add(() => init(r)) : init && init(r);
  initCommon();
  // Scrollposition
  if (r.name === "katalog" && catScroll) scrollToY(catScroll, true);
  else if (r.section) requestAnimationFrame(() => scrollToEl(document.getElementById("s-" + r.section), true));
  else scrollToY(0, true);
  if (hasG && typeof ScrollTrigger !== "undefined") requestAnimationFrame(() => ScrollTrigger.refresh());
}

/* ---------- Gemeinsame Bewegung ---------- */
function splitWords(el) {
  if (!el || el.dataset.split) return [];
  el.dataset.split = 1;
  const label = el.textContent.trim();
  el.setAttribute("aria-label", label);
  const words = label.split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${esc(w)}</span></span>`).join(" ");
  return $$(".w>span", el);
}
function initCommon() {
  if (!hasG || RM) return;
  ctx.add(() => {
    $$("[data-kin]").forEach(h => {
      const parts = splitWords(h);
      gsap.from(parts, { yPercent: 115, duration: .9, ease: "power4.out", stagger: .045, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    });
    ScrollTrigger.batch(".reveal", {
      start: "top 90%", once: true,
      onEnter: els => gsap.fromTo(els, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "power3.out", stagger: .08, overwrite: true })
    });
    $$(".reveal").forEach(el => { if (el.getBoundingClientRect().top > innerHeight) gsap.set(el, { opacity: 0, y: 36 }); });
  });
  if (FINE) {
    $$(".mag").forEach(b => {
      const mv = e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3, ease: "power2.out" }); };
      const lv = () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,.4)" });
      b.addEventListener("pointermove", mv); b.addEventListener("pointerleave", lv);
    });
    $$(".tilt").forEach(c => {
      const mv = e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(c, { rotateY: px * 7, rotateX: -py * 7, transformPerspective: 900, duration: .4, ease: "power2.out" }); };
      const lv = () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .7, ease: "power3.out" });
      c.addEventListener("pointermove", mv); c.addEventListener("pointerleave", lv);
    });
  }
  // Piktogramme außerhalb des sichtbaren Bereichs pausieren
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("paused", !e.isIntersecting)));
  $$(".gl").forEach(g => { g.classList.add("paused"); io.observe(g); });
  cleanups.push(() => io.disconnect());
}

/* ================= STARTSEITE ================= */
const TASKS = [
  { img: "empfang", t: "Anrufe verpassen", d: "Während Sie auf der Baustelle oder im Termin sind, nimmt der Telefonempfang Anliegen auf, plant Rückrufe und verteilt sie an die richtige Person.", ids: ["01", "04", "05"] },
  { img: "vertrieb", t: "Angebote schreiben", d: "Aus einer Anfrage werden Menge, Wunschtermin und offene Fragen. Der Angebotsentwurf nutzt Ihren Leistungskatalog, Ihr Vertrieb prüft und entscheidet.", ids: ["21", "24", "26"] },
  { img: "finanzen", t: "Rechnungen prüfen", d: "Eingangsrechnungen werden erfasst, mit Bestellung und Lieferung abgeglichen und mögliche Doppelungen nebeneinander gelegt.", ids: ["41", "42", "43"] },
  { img: "webdesign", t: "Meine Website erneuern", d: "Eine eigenständige Website mit klarer Struktur, schnellen Seiten und Formularen, die Anfragen sauber vorbereiten. Auf Wunsch mit KI-Agenten verbunden.", web: true }
];
const DEMOS = ["04", "41", "17"], DEMOIMG = { "04": "empfang", "41": "finanzen", "17": "projekte" };
const PROC = [
  ["Kennenlernen", "Wir hören zu: Wo bleibt Arbeit liegen, welche Software nutzen Sie, wer prüft heute was? Daraus entsteht ein erster Vorschlag."],
  ["Ablauf planen", "Wir legen fest, welche Daten ein Agent sieht, wo ein Mensch prüft und was als Ergebnis herauskommt. Für Websites: Struktur, Inhalte, Gestaltung."],
  ["Mit Beispieldaten testen", "Bevor echte Kundendaten fließen, läuft alles mit Beispieldaten. Sie sehen Ergebnisse und Sonderfälle und geben Rückmeldung."],
  ["Einführen und betreuen", "Schrittweise Einführung mit Ihrem Team, klare Zuständigkeiten und auf Wunsch laufende Pflege und Anpassungen."]
];
const FAQ = [
  ["Funktioniert das mit unserer vorhandenen Software?", "Häufig ja, aber nicht automatisch. Im Kennenlernen prüfen wir, welche Programme Sie nutzen und welche Schnittstellen es gibt. Wo keine Anbindung möglich ist, sagen wir das offen und schlagen einen Zwischenweg vor, etwa über E-Mail oder Tabellen."],
  ["Entscheidet die KI selbst?", "Nein. Unsere Agenten bereiten vor: Sie erfassen, sortieren, entwerfen und markieren Unklarheiten. Zahlungen, Personalentscheidungen, verbindliche Zusagen und Rechtsauskünfte bleiben bei Ihren Mitarbeitenden. Für jeden Agenten ist festgelegt, wer prüft."],
  ["Was kostet ein Projekt?", "Das hängt vom Umfang ab: Anzahl der Agenten, nötige Anbindungen, Datenqualität und bei Websites Seitenzahl, Inhalte und Funktionen. Nach dem Kennenlernen erhalten Sie ein schriftliches Angebot. Pauschalpreise ohne Kenntnis Ihrer Abläufe nennen wir nicht."],
  ["Wie lange dauert die Umsetzung?", "Das klären wir im Angebot anhand Ihres Umfangs. Ein einzelner Agent mit vorhandener Datenquelle ist schneller eingerichtet als mehrere verknüpfte Abläufe mit neuen Schnittstellen."],
  ["Auf welche Daten greifen die Agenten zu?", "Nur auf die Quellen, die Sie ausdrücklich freigeben, und nur so weit, wie die Aufgabe es erfordert. Zugriffe, Speicherorte und Löschfristen legen wir gemeinsam fest und dokumentieren sie."],
  ["Kann ich einzelne Agenten buchen oder nur Pakete?", "Beides. Sie können mit einem Agenten beginnen, mehrere kombinieren oder nur eine Website beauftragen. Kombinationen wie Erstgespräch, Angebotsentwurf und Auftragsübergabe ergänzen sich besonders gut."]
];
const ind = { cur: "bau-handwerksbetriebe" };

function homeHTML() {
  const a = H.byId;
  return `<div class="home" id="home">
  <section class="vh" id="vh" aria-labelledby="vh-h">
    <canvas class="vh-glow" id="vhGlow" aria-hidden="true"></canvas>
    <svg class="vh-eq" id="vhEq" aria-hidden="true"></svg>
    <img class="vh-sil" id="vhSil" src="media/silhouette.webp" alt="" aria-hidden="true">
    <div class="vh-txt">
      <h1 id="vh-h" class="vh-h"><span class="l"><span class="w1">Verlässliche</span> KI-Assistenten</span> <span class="l">für Ihren Betriebsalltag</span></h1>
      <p class="vh-sub">Wir verbinden KI mit den Regeln Ihres Betriebs. So bleiben Gespräche verlässlich, vom ersten Anruf bis zum fertigen Entwurf.</p>
      <div class="vh-cta"><a class="vbtn cream" href="#anfrage" data-mode="beratung">Beratung buchen</a><a class="vbtn glass" href="#ki-agenten">Agenten ansehen</a></div>
    </div>
    <div class="vcard vc-agent" aria-hidden="true">
      <div class="vc-h"><span class="vlogo"><i></i><i></i><i></i></span><b>Agent erstellen</b></div>
      <div class="vc-sel">Modell wählen <span>⌄</span></div>
      <div class="vc-btn">Einrichten</div>
    </div>
    <div class="vcard vc-chat" aria-hidden="true">
      <div class="vc-tools"><i></i><i></i><i></i><i></i></div>
      <div class="vc-bub">Die Terrasse in der Lindenstraße ist in Arbeit, Fertigstellung bis KW 22.</div>
      <div class="vc-in"><span>Welcher Termin passt am besten …</span><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 8l12-6-4 13-2.5-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="vc-mic" id="vhMic"><svg width="14" height="14" viewBox="0 0 16 16"><rect x="5.5" y="1.5" width="5" height="9" rx="2.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M3 8a5 5 0 0 0 10 0M8 13v2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg></span></div>
    </div>
    <p class="vh-note">Beispieldarstellung · fiktive Daten</p>
  </section>
  <svg class="spine" id="spine" aria-hidden="true"><path class="track"/><path class="draw"/><g class="nodes"></g><circle class="head" r="5"/></svg>
  <section class="hero" data-node aria-labelledby="h1">
    <div class="wrap">
      <div class="hero-txt">
        <p class="eyebrow">Webdesign und KI-Agenten für Ihr Büro</p>
        <h2 class="h1" id="h1">Websites, die Kunden gewinnen. KI-Agenten, die Arbeit übernehmen.</h2>
        <p class="lead hero-in">Wir gestalten Ihre Website und verbinden sie mit Ihren Büroabläufen. So wird aus einer Anfrage ein vorbereiteter Rückruf, ein Terminvorschlag oder ein Angebotsentwurf.</p>
        <div class="ctas hero-in">
          <a class="btn cobalt mag" href="#ki-agenten">KI-Agenten entdecken${ARR}</a>
          <a class="btn ghost mag" href="#anfrage" data-mode="angebot" data-wd-add>Website planen</a>
          <a class="tlink" href="#anfrage" data-mode="beratung">Persönlich beraten lassen</a>
        </div>
      </div>
      <div class="hero-vis">
        <div class="stage on-dark" id="stage" aria-label="Beispielablauf: Eine Anfrage wird zum Angebotsentwurf">
          ${img("hero", "stagebg", true)}<div class="shade"></div>
          <span class="tag">Beispielablauf · fiktive Daten</span>
          <svg class="wire" id="wire" aria-hidden="true"><path id="w1" pathLength="1"/><path id="w2" pathLength="1"/><circle id="wd" r="4" opacity="0"/></svg>
          <div class="win" id="win">
            <div class="bar"><i></i><i></i><i></i><span>pflasterbau-beispiel.de/anfrage</span></div>
            <div class="site">
              <div class="logo">Pflasterbau Beispiel <small>Anfrage</small></div>
              <div class="heroimg"></div>
              <div class="msg" id="msg"><span class="from">Neue Nachricht · Kontaktformular</span>„Wir möchten <span class="hl" id="hl1">45 m²</span> Terrasse neu pflastern lassen. Ist im <span class="hl" id="hl2">Mai</span> noch ein Termin frei?“</div>
              <div class="ask" id="ask"><span class="from">Automatische Rückfrage</span>Gern! Welcher Belag ist geplant, zum Beispiel Betonstein oder Naturstein?</div>
              <div class="reply" id="reply"><span class="from">Kunde</span>Betonstein, bitte.</div>
            </div>
          </div>
          <div class="agentp a21" id="p21">
            <h4><span class="no">Nr. 21</span>${esc(a["21"].name)}</h4>
            <dl class="fld"><dt>Fläche</dt><dd><span class="v" id="v1">–</span></dd><dt>Zeitraum</dt><dd><span class="v" id="v2">–</span></dd><dt>Belag</dt><dd><span class="v" id="v3">offen</span></dd></dl>
            <div class="q" id="q">Rückfrage: Welcher Belag ist vorgesehen?</div>
          </div>
          <div class="agentp a24" id="p24">
            <h4><span class="no">Nr. 24</span>${esc(a["24"].name)}</h4>
            <ul class="list"><li id="l1"><span>Pflaster verlegen · 45 m²</span><span class="st">aus Katalog</span></li><li id="l2"><span>Material · Betonstein</span><span class="st">übernommen</span></li><li id="l3" class="open"><span>Unterbau prüfen</span><span class="st">offen</span></li></ul>
            <span class="draft" id="draft">${CK} Entwurf zur Prüfung</span>
          </div>
          <div class="ctrl">
            <button class="ib" id="dPrev" aria-label="Vorheriger Schritt">${ICO.prev}</button>
            <button class="ib" id="dPlay" aria-label="Pause">${ICO.pause}</button>
            <button class="ib" id="dNext" aria-label="Nächster Schritt">${ICO.next}</button>
            <div class="steps" aria-hidden="true"><i><b></b></i><i><b></b></i><i><b></b></i><i><b></b></i></div>
            <span class="endcard" id="endcard">
              <button class="btn white sm" data-add="21,24">Beide Agenten auswählen</button>
              <button class="btn ghost sm" id="dReplay">Erneut ansehen</button>
            </span>
          </div>
          <div class="grain"></div>
          <p class="sr" id="stageLive" aria-live="polite"></p>
        </div>
        <p class="stagecap">Keine Festpreise, kein bestätigter Termin: Der Entwurf geht immer zuerst an Ihr Team. <a class="tlink" href="#agent-${a["24"].slug}">Mehr zu Nr. 24</a></p>
      </div>
    </div>
  </section>

  <section class="sec tint" id="s-aufgaben" data-node aria-labelledby="h-aufg">
    <div class="wrap">
      <div class="tasks" id="tasks">
        <div>
          <h2 id="h-aufg" data-kin>Wo bleibt bei Ihnen Arbeit liegen?</h2>
          <p class="mute reveal" style="margin:16px 0 24px;max-width:30em">Wählen Sie eine Aufgabe. Rechts sehen Sie, welche Agenten sie übernehmen können.</p>
          <div class="tasklist" role="tablist" aria-label="Aufgaben">
            ${TASKS.map((t, i) => `<button role="tab" id="tt${i}" aria-controls="pv${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-task="${i}"><span class="n num">0${i + 1}</span>${esc(t.t)}<span class="bar"></span></button>`).join("")}
          </div>
        </div>
        <div class="preview">
          ${TASKS.map((t, i) => `<div class="pv ${i === 0 ? "on" : ""}" id="pv${i}" role="tabpanel" aria-labelledby="tt${i}">
            <div class="pvimg">${img(t.img)}</div><span class="chip">${t.web ? "Webdesign" : "Passende KI-Agenten"}</span>
            <h3>${esc(t.t)}</h3><p class="mute">${esc(t.d)}</p>
            ${t.web ? `<div class="mini"><div><b>1</b>Struktur und Inhalte planen</div><div><b>2</b>Gestaltung für Desktop und Smartphone</div><div><b>3</b>Formulare, die Anfragen vorbereiten</div></div>
              <div class="act"><a class="btn cobalt mag" href="#anfrage" data-mode="angebot" data-wd-add>Website planen${ARR}</a><button class="btn ghost" data-wd-toggle aria-pressed="${sel.wd}">Webdesign auswählen</button></div>`
            : `<div class="mini">${t.ids.map(id => `<div><b class="num">${id}</b><span><strong>${esc(H.byId[id].name)}</strong><br><span class="mute" style="font-size:.9rem">${esc(H.byId[id].aufgabe)}</span></span></div>`).join("")}</div>
              <div class="act"><button class="btn cobalt" data-add="${t.ids.join(",")}">Diese ${t.ids.length} auswählen</button><a class="btn ghost" href="#ki-agenten" data-preset="${esc(t.t)}|${t.ids.join(",")}">Im Katalog ansehen</a></div>`}
          </div>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="band" aria-label="Bildstrecke">
    <div class="bandimg">${img("vertrieb")}</div>
    <div class="wrap bandtxt"><p class="bq reveal">„Aus einer Anfrage wird ein vorbereiteter Entwurf. Entscheiden tut Ihr Team.“</p><p class="bcap reveal">Beispielmotiv Handwerk · Garten- und Landschaftsbau</p></div>
  </section>

  <section class="sec" id="s-webdesign" data-node aria-labelledby="h-web">
    <div class="wrap">
      <div class="sechead"><h2 id="h-web" data-kin>Zwei Leistungen, gleichwertig anfragbar.</h2><p class="reveal">Sie brauchen nur eine neue Website? Gerne. Sie möchten, dass Ihre Website Anfragen gleich für das Büro vorbereitet? Auch das.</p></div>
      <div class="svc">
        <article class="svccard tilt reveal"><div class="svcimg">${img("webdesign")}</div><span class="chip">Webdesign</span><h3>Eine eigenständige Website</h3>
          <ul><li>Konzeption, Struktur und Texte</li><li>Gestaltung für Desktop und Smartphone</li><li>Umsetzung mit schnellen Ladezeiten und technischer SEO</li><li>Formulare, die genau die Angaben abfragen, die Sie brauchen</li><li>Optional laufende Pflege</li></ul>
          <a class="btn mag" href="#anfrage" data-mode="angebot" data-wd-add>Website planen${ARR}</a></article>
        <article class="svccard alt tilt reveal"><div class="svcimg">${img("postfach")}</div><span class="chip" style="background:#ffffff1a">Website + KI</span><h3>Website, verbunden mit Ihrem Büro</h3>
          <ul><li>Alles aus dem Webdesign</li><li>Anfragen werden erfasst, sortiert und vorbereitet</li><li>Rückrufe, Terminvorschläge und Angebotsentwürfe zur Prüfung</li><li>Klar festgelegt, wo ein Mensch entscheidet</li></ul>
          <a class="btn mag" href="#ki-agenten">Passende Agenten wählen${ARR}</a></article>
      </div>
      <div class="flow" id="flow">
        <svg class="fl" id="flsvg" aria-hidden="true"><path id="flp" pathLength="1"/></svg>
        <div class="box reveal"><span class="lab">1 · Auf Ihrer Website</span><h4>Anfrageformular Terrasse</h4>
          <div class="row"><span>Fläche</span><b>45 m²</b></div><div class="row"><span>Wunschzeitraum</span><b>Mai</b></div><div class="row"><span>Rückruf</span><b>Di, 10–12 Uhr</b></div></div>
        <div class="box reveal"><span class="lab">2 · Agenten bereiten vor</span><h4>Nr. 21 und Nr. 04</h4>
          <div class="row"><span>Bedarf erfasst</span><b>vollständig</b></div><div class="row"><span>Belag</span><b style="color:#8a5a00">Rückfrage</b></div><div class="row"><span>Rückruf</span><b>Aufgabe angelegt</b></div></div>
        <div class="box reveal"><span class="lab">3 · In Ihrem Büro</span><h4>Backoffice</h4>
          <div class="row"><span>Vertrieb</span><b>Rückruf Di 10 Uhr</b></div><div class="row"><span>Angebot</span><b>Entwurf zur Prüfung</b></div><div class="row"><span>Entscheidung</span><b>bei Ihrem Team</b></div></div>
      </div>
    </div>
  </section>

  <section class="sec dark on-dark" id="s-demos" data-node aria-labelledby="h-demo">
    <div class="wrap">
      <div class="sechead"><h2 id="h-demo" data-kin>Drei Agenten bei der Arbeit.</h2><p class="reveal">Interaktive Abläufe mit Beispieldaten aus drei Bereichen. Schritte laufen automatisch oder per Klick.</p></div>
      <div class="demos">
        ${DEMOS.map(id => { const x = H.byId[id]; return `<article class="demo reveal" data-demo><div class="demoimg">${img(DEMOIMG[id])}</div>
          <div class="top"><div class="gl">${glyph(x)}</div><div><small>Nr. ${x.id} · ${esc(x.bereich)}</small><h3>${esc(x.name)}</h3></div></div>
          <div class="screen" aria-live="polite">
            <div class="stp on"><span class="lbl">Eingabe</span><p>${esc(x.eingabe)}</p></div>
            <div class="stp"><span class="lbl">Verarbeitung</span><p>${esc(x.aufgabe)}</p></div>
            <div class="stp"><span class="lbl">Ergebnis</span><p>${esc(x.ergebnis)}</p></div>
            <div class="stp"><span class="lbl">Sonderfall</span><p class="warn">${esc(x.sonderfall)}</p><p style="font-size:.82rem;color:#9aa3b2">Prüft: ${esc(x.verantwortlich)}</p></div>
          </div>
          <div class="nav2"><button class="ib" data-dp aria-label="Vorheriger Schritt">${ICO.prev}</button><div class="dots"><i class="on"></i><i></i><i></i><i></i></div><button class="ib" data-dn aria-label="Nächster Schritt">${ICO.next}</button></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="pick" data-pick="${x.id}">${CK}<span class="t">Auswählen</span></button><a class="tlink" style="color:#fff" href="#agent-${x.slug}" data-vt>Details</a></div>
        </article>`; }).join("")}
      </div>
      <div style="margin-top:40px"><a class="btn cobalt mag" href="#ki-agenten">Alle 100 Agenten ansehen${ARR}</a></div>
    </div>
  </section>

  <section class="sec" id="s-branchen" data-node aria-labelledby="h-ind">
    <div class="wrap">
      <div class="sechead"><h2 id="h-ind" data-kin>Was passt zu Ihrem Betrieb?</h2><p class="reveal">Wählen Sie Ihre Büroart. Sie sehen drei Agenten, die in dieser Reihenfolge zusammenarbeiten.</p></div>
      <div class="ind">
        <div class="indlist reveal" role="group" aria-label="Büroarten" data-lenis-prevent>${H.BUEROARTEN.map(b => `<button aria-pressed="${b.slug === ind.cur}" data-ind="${b.slug}">${esc(b.name)}</button>`).join("")}</div>
        <div class="indres reveal" id="indres" aria-live="polite"></div>
      </div>
    </div>
  </section>

  <section class="sec dark on-dark proc" id="s-ablauf" data-node aria-labelledby="h-proc">
    <div class="wrap"><div class="sechead"><h2 id="h-proc" data-kin>So läuft ein Projekt ab.</h2><p class="reveal">Vier Schritte, keine Überraschungen. Echte Kundendaten kommen erst ins Spiel, wenn die Beispieldaten überzeugen.</p></div></div>
    <div class="ptrack" id="ptrack">${PROC.map((p, i) => `<article class="pstep"><span class="big num">0${i + 1}</span><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></article>`).join("")}</div>
    <div class="pbar" aria-hidden="true"><i id="pbar"></i></div>
  </section>

  <section class="sec" id="s-faq" data-node aria-labelledby="h-faq">
    <div class="wrap">
      <div class="sechead"><h2 id="h-faq" data-kin>Häufige Fragen</h2><p class="reveal">Ehrliche Antworten, auch wenn sie „kommt darauf an“ lauten.</p></div>
      <div class="faq">${FAQ.map(f => `<details class="reveal"><summary>${esc(f[0])}<span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>${esc(f[1])}</p></div></details>`).join("")}</div>
    </div>
  </section>

  <section class="sec dark on-dark kband" id="s-kontakt" data-node aria-labelledby="h-kon">${img("hero", "kbg")}<div class="kshade"></div>
    <div class="wrap cband">
      <div><h2 id="h-kon" data-kin>Erzählen Sie uns, was Sie vereinfachen möchten.</h2>
        <div class="ctas reveal" style="margin-top:30px"><a class="btn cobalt mag" href="#anfrage" data-mode="beratung">Beratung anfragen${ARR}</a><a class="btn ghost mag" href="#anfrage" data-mode="angebot">Angebot anfordern</a></div></div>
      <div class="direct reveal">${directLinks()}</div>
    </div>
  </section>
  </div>`;
}
function directLinks() {
  return `<a href="${esc(C.telefonLink)}"><span>Anrufen<small class="num">${esc(C.telefon)}</small></span>${ARR}</a>
    <a href="${esc(C.whatsapp)}" target="_blank" rel="noopener">${"<span>WhatsApp<small>Öffnet WhatsApp in einem neuen Fenster</small></span>"}${ARR}</a>
    ${C.email ? `<a href="mailto:${esc(C.email)}"><span>E-Mail<small>${esc(C.email)}</small></span>${ARR}</a>` : ""}`;
}

function initHome() {
  voiceHero();
  heroText();
  heroDemo();
  tasksScene();
  flowLine();
  demosInit();
  indRender(true);
  $$("[data-ind]").forEach(b => b.addEventListener("click", () => { ind.cur = b.dataset.ind; $$("[data-ind]").forEach(x => x.setAttribute("aria-pressed", x === b)); indRender(); }));
  procScene();
  faqInit();
  if (!RM && hasG) {
    gsap.fromTo(".bandimg", { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".band", start: "top 90%", end: "top 20%", scrub: true } });
    gsap.fromTo(".bandimg img", { yPercent: -12, scale: 1.18 }, { yPercent: 12, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
    $$(".pvimg img,.svcimg img,.demoimg img").forEach(im => gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    gsap.fromTo(".kbg", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".kband", start: "top bottom", end: "bottom bottom", scrub: true } });
  }
  spine();
}
function heroText() {
  const h = $("#h1");
  if (RM || !hasG) return;
  const parts = splitWords(h);
  gsap.from(parts, { yPercent: 118, rotate: 4, duration: 1.05, ease: "power4.out", stagger: .06, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  gsap.from(".hero .eyebrow", { opacity: 0, x: -20, duration: .7, ease: "power3.out" });
  gsap.from(".hero-in", { opacity: 0, y: 24, duration: .8, ease: "power3.out", stagger: .1, delay: .45 });
  gsap.from("#stage", { clipPath: "inset(8% 8% 8% 8% round 24px)", opacity: 0, scale: .96, duration: 1.2, ease: "power3.out", delay: .15 });
  // Parallax der Bühne
  if (FINE) {
    const st = $("#stage");
    const mv = e => { const r = st.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      gsap.to("#win", { x: px * -10, y: py * -8, duration: .8, ease: "power2.out" });
      gsap.to(".agentp", { x: px * 14, y: py * 10, duration: .8, ease: "power2.out" });
      gsap.to(".stage .stagebg", { x: px * -16, duration: 1.2, ease: "power2.out" }); };
    st.addEventListener("pointermove", mv);
  }
  gsap.to(".stage .stagebg", { yPercent: 8, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
}
function heroDemo() {
  const st = $("#stage"); if (!st) return;
  const live = $("#stageLive");
  const STEPS = [2, 5, 8, 10];
  const LABELS = ["Eine Anfrage kommt über die Website an.", "Nr. 21 erkennt 45 m² und Mai und fragt automatisch nach dem Belag.", "Nach der Antwort Betonstein bereitet Nr. 24 Positionen vor.", "Entwurf zur Prüfung. Der Ablauf bleibt stehen."];
  // Kabelpfade aus der echten Lage der Elemente
  function wires() {
    const s = st.getBoundingClientRect();
    const c = (el, ax, ay) => { const r = el.getBoundingClientRect(); return [r.left - s.left + r.width * ax, r.top - s.top + r.height * ay]; };
    const narrow = st.clientWidth < 600;
    const [x1, y1] = narrow ? c($("#msg"), .5, 1) : c($("#msg"), 1, .5), [x2, y2] = narrow ? c($("#p21"), .3, 0) : c($("#p21"), 0, .1);
    const [x3, y3] = narrow ? c($("#p21"), .7, 1) : c($("#p21"), .5, 1), [x4, y4] = c($("#p24"), narrow ? .7 : .5, 0);
    $("#w1").setAttribute("d", narrow ? `M${x1} ${y1} C${x1} ${y1 + 60} ${x2} ${y2 - 60} ${x2} ${y2}` : `M${x1} ${y1} C${x1 + 40} ${y1} ${x2 - 40} ${y2} ${x2} ${y2}`);
    $("#w2").setAttribute("d", `M${x3} ${y3} C${x3} ${y3 + 30} ${x4} ${y4 - 30} ${x4} ${y4}`);
  }
  wires();
  const ro = new ResizeObserver(wires); ro.observe(st); cleanups.push(() => ro.disconnect());
  if (!hasG) return;
  const set0 = () => {
    gsap.set(["#win", "#p21", "#p24", "#ask", "#reply", "#q", "#draft", "#l1", "#l2", "#l3"], { opacity: 0 });
    gsap.set(["#w1", "#w2"], { strokeDasharray: 1, strokeDashoffset: 1 });
    $$(".hl", st).forEach(h => h.classList.remove("on"));
  };
  set0();
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
  tl.addLabel("s0", 0)
    .fromTo("#win", { opacity: 0, y: 30, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .7 }, .1)
    .fromTo("#msg", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6 }, .7)
    .addLabel("s1", 2)
    .call(() => $("#hl1").classList.add("on"), null, 2.1)
    .call(() => $("#hl2").classList.add("on"), null, 2.5)
    .fromTo("#p21", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .6 }, 2.3)
    .to("#w1", { strokeDashoffset: 0, duration: .9, ease: "power2.inOut" }, 2.6)
    .fromTo("#v1", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, onStart: () => $("#v1").textContent = "45 m²" }, 3.4)
    .fromTo("#v2", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, onStart: () => $("#v2").textContent = "Mai" }, 3.7)
    .fromTo("#q", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5 }, 4.1)
    .fromTo("#ask", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5 }, 4.4)
    .addLabel("s2", 5)
    .fromTo("#reply", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5 }, 5.1)
    .fromTo("#v3", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, onStart: () => $("#v3").textContent = "Betonstein" }, 5.7)
    .to("#q", { opacity: .35, duration: .3 }, 5.8)
    .fromTo("#p24", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .6 }, 6)
    .to("#w2", { strokeDashoffset: 0, duration: .7, ease: "power2.inOut" }, 6.1)
    .fromTo(["#l1", "#l2", "#l3"], { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .4, stagger: .35 }, 6.6)
    .addLabel("s3", 8)
    .fromTo("#draft", { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(2)" }, 8.3)
    .addLabel("end", 10);
  // Werte zurücksetzen, wenn man zurückspult
  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    if (t < 3.4) $("#v1").textContent = "–"; if (t < 3.7) $("#v2").textContent = "–"; if (t < 5.7) $("#v3").textContent = "offen";
    if (t < 2.1) $("#hl1").classList.remove("on"); if (t < 2.5) $("#hl2").classList.remove("on");
    const bars = $$(".ctrl .steps b", st); let prev = 0;
    STEPS.forEach((end, i) => { gsap.set(bars[i], { scaleX: Math.max(0, Math.min(1, (t - prev) / (end - prev))) }); prev = end; });
    $("#endcard").classList.toggle("on", t >= 9.6);
  });
  tl.eventCallback("onComplete", () => setPlay(false));
  let playing = !RM, step = -1;
  const curStep = () => { const t = tl.time(); return STEPS.findIndex(e => t < e - .01) === -1 ? 3 : STEPS.findIndex(e => t < e - .01); };
  function announce() { const s = curStep(); if (s !== step) { step = s; live.textContent = `Schritt ${s + 1} von 4: ${LABELS[s]}`; } }
  tl.eventCallback("onUpdate", (f => () => { f(); announce(); })(tl.eventCallback("onUpdate")));
  function setPlay(p) { playing = p; $("#dPlay").innerHTML = p ? ICO.pause : ICO.play; $("#dPlay").setAttribute("aria-label", p ? "Pause" : "Abspielen"); }
  function go(t) { if (RM) { tl.pause(); tl.seek(t, false); setPlay(false); } else { tl.seek(t); if (playing) tl.play(); } announce(); }
  $("#dPlay").addEventListener("click", () => { if (playing) { tl.pause(); setPlay(false); } else { if (tl.progress() === 1) tl.seek(0); tl.play(); setPlay(true); } });
  $("#dNext").addEventListener("click", () => { const s = curStep(); go(RM ? STEPS[Math.min(3, s + 1)] : (s >= 3 ? 10 : [2, 5, 8, 10][s])); });
  $("#dPrev").addEventListener("click", () => { const s = curStep(); const starts = [0, 2, 5, 8]; go(RM ? STEPS[Math.max(0, s - 1)] : starts[Math.max(0, (tl.time() - starts[s] < .6 ? s - 1 : s))]); });
  $("#dReplay").addEventListener("click", () => { if (RM) go(2); else { tl.seek(0); tl.play(); setPlay(true); } });
  if (RM) { tl.seek(2, false); setPlay(false); announce(); }
  else {
    setPlay(true); tl.play();
    ScrollTrigger.create({ trigger: st, start: "top bottom", end: "bottom top", onLeave: () => tl.pause(), onLeaveBack: () => tl.pause(), onEnter: () => playing && tl.play(), onEnterBack: () => playing && tl.play() });
  }
  cleanups.push(() => tl.kill());
}
function tasksScene() {
  let cur = 0;
  const tabs = $$("[data-task]"), pvs = $$(".pv");
  function show(i, fromScroll) {
    if (i === cur) return;
    const old = pvs[cur], nw = pvs[i]; cur = i;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    if (RM || !hasG) { old.classList.remove("on"); nw.classList.add("on"); return; }
    gsap.killTweensOf([old, nw]);
    gsap.to(old, { opacity: 0, y: -24, rotateX: 8, duration: .35, ease: "power2.in", onComplete: () => { old.classList.remove("on"); gsap.set(old, { clearProps: "all" }); } });
    nw.classList.add("on");
    gsap.fromTo(nw, { opacity: 0, y: 40, clipPath: "inset(30% 0 0 0 round 12px)" }, { opacity: 1, y: 0, clipPath: "inset(0% 0 0 0 round 12px)", duration: .6, ease: "power3.out", delay: .15 });
    gsap.from($$(".mini>div", nw), { opacity: 0, x: 24, duration: .45, stagger: .07, ease: "power2.out", delay: .3 });
  }
  let trig = null;
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      if (trig && trig.isActive !== undefined && trig.start !== trig.end && innerWidth > 800) {
        scrollToY(trig.start + (i + .5) / 4 * (trig.end - trig.start));
      }
      show(i);
    });
    t.addEventListener("keydown", e => {
      const k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (k) { e.preventDefault(); const n = (i + k + 4) % 4; tabs[n].focus(); show(n); }
    });
  });
  if (RM || !hasG) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 801px)", () => {
    trig = ScrollTrigger.create({ trigger: "#tasks", start: "center center", end: "+=180%", pin: "#s-aufgaben", pinSpacing: true, anticipatePin: 1,
      onUpdate: s => show(Math.min(3, Math.floor(s.progress * 4)), true) });
    return () => { trig = null; };
  });
  cleanups.push(() => mm.revert());
}
function flowLine() {
  const f = $("#flow"); if (!f) return;
  function draw() {
    const boxes = $$(".box", f), r = f.getBoundingClientRect();
    if (boxes.length < 3) return;
    const p = boxes.map(b => b.getBoundingClientRect());
    const y = p[0].top - r.top + 58;
    const d = `M${p[0].right - r.left - 10} ${y} C${p[0].right - r.left + 20} ${y} ${p[1].left - r.left - 20} ${y + 30} ${p[1].left - r.left + 10} ${y + 30} M${p[1].right - r.left - 10} ${y + 30} C${p[1].right - r.left + 20} ${y + 30} ${p[2].left - r.left - 20} ${y} ${p[2].left - r.left + 10} ${y}`;
    $("#flp").setAttribute("d", d);
  }
  draw(); const ro = new ResizeObserver(draw); ro.observe(f); cleanups.push(() => ro.disconnect());
  if (RM || !hasG) return;
  gsap.fromTo("#flp", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: f, start: "top 75%", end: "bottom 55%", scrub: .6 } });
  gsap.from($$(".row", f), { opacity: 0, x: -14, duration: .4, stagger: .06, ease: "power2.out", scrollTrigger: { trigger: f, start: "top 70%", once: true } });
}
function demosInit() {
  $$("[data-demo]").forEach((d, di) => {
    const st = $$(".stp", d), dots = $$(".dots i", d); let i = 0, timer = null, vis = false, hold = false;
    const show = n => { i = (n + 4) % 4; st.forEach((s, k) => s.classList.toggle("on", k === i)); dots.forEach((s, k) => s.classList.toggle("on", k <= i)); };
    const tick = () => { if (vis && !hold && !RM) show(i + 1); };
    $("[data-dn]", d).addEventListener("click", () => show(i + 1));
    $("[data-dp]", d).addEventListener("click", () => show(i - 1));
    d.addEventListener("pointerenter", () => hold = true); d.addEventListener("pointerleave", () => hold = false);
    d.addEventListener("focusin", () => hold = true); d.addEventListener("focusout", () => hold = false);
    const io = new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting), { threshold: .4 }); io.observe(d);
    setTimeout(() => { timer = setInterval(tick, 2800); }, di * 600);
    cleanups.push(() => { io.disconnect(); clearInterval(timer); });
  });
}
function indRender(first) {
  const b = H.BUEROARTEN.find(x => x.slug === ind.cur) || H.BUEROARTEN[0];
  const box = $("#indres");
  box.innerHTML = `<span class="chip">${esc(b.name)}</span><h3 style="margin-top:12px">${esc(b.ablauf)}</h3>
    <div class="chain">${b.ids.map((id, k) => { const a = H.byId[id]; return `<div class="lnk"><span class="no num">Schritt ${k + 1} · Nr. ${a.id}</span><h4>${esc(a.name)}</h4>
      ${id === "29" ? '<span class="note">Startet erst, wenn eine Bestellung vorliegt.</span>' : ""}<p>${esc(a.aufgabe)}</p>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="pick" data-pick="${a.id}">${CK}<span class="t">Auswählen</span></button><a class="tlink" href="#agent-${a.slug}">Details</a></div></div>`; }).join("")}</div>
    <button class="btn cobalt" data-add="${b.ids.join(",")}">Alle drei hinzufügen</button>`;
  syncSel();
  if (!first && !RM && hasG) gsap.from($$(".lnk", box), { opacity: 0, y: 30, rotateX: -12, transformPerspective: 800, duration: .55, stagger: .09, ease: "power3.out" });
}
function procScene() {
  if (RM || !hasG) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 801px)", () => {
    const tr = $("#ptrack");
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth + 80);
    const tw = gsap.to(tr, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#s-ablauf", start: "top top", end: () => "+=" + dist(), pin: true, scrub: .8, invalidateOnRefresh: true,
      onUpdate: s => gsap.set("#pbar", { scaleX: s.progress }) } });
    $$(".pstep", tr).forEach(s => gsap.from($(".big", s), { yPercent: 60, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: s, containerAnimation: tw, start: "left 85%", end: "left 55%", scrub: true } }));
  });
  cleanups.push(() => mm.revert());
}
function faqInit() {
  $$(".faq details").forEach(d => {
    const s = $("summary", d), a = $(".ans", d);
    s.addEventListener("click", e => {
      if (RM || !hasG) return;
      e.preventDefault();
      if (d.open) gsap.to(a, { height: 0, duration: .35, ease: "power2.inOut", onComplete: () => { d.open = false; gsap.set(a, { clearProps: "height" }); ScrollTrigger.refresh(); } });
      else { d.open = true; gsap.fromTo(a, { height: 0 }, { height: "auto", duration: .45, ease: "power3.out", onComplete: () => ScrollTrigger.refresh() }); gsap.from($("p", a), { y: 12, opacity: 0, duration: .4, delay: .08 }); }
    });
  });
}
function spine() {
  const svg = $("#spine"), home = $("#home");
  if (!svg || !hasG) return;
  const track = $("path.track", svg), draw = $("path.draw", svg), head = $("circle.head", svg), ng = $(".nodes", svg);
  let total = 0, samples = [], nodes = [];
  function build() {
    if (innerWidth <= 1100) return;
    const hr = home.getBoundingClientRect(), top0 = hr.top + window.scrollY;
    const wrap = $(".hero .wrap");
    const x = Math.max(10, wrap.getBoundingClientRect().left + parseFloat(getComputedStyle(wrap).paddingLeft) - 30);
    const secs = $$("[data-node]", home);
    const pts = secs.map(s => { const h = s.querySelector("h1,h2") || s; return h.getBoundingClientRect().top + window.scrollY - top0 + 18; });
    const H2 = home.offsetHeight;
    svg.setAttribute("height", H2); svg.setAttribute("viewBox", `0 0 ${innerWidth} ${H2}`); svg.style.height = H2 + "px";
    let d = `M${x} ${pts[0] - 40}`;
    pts.forEach((y, i) => {
      if (i === 0) { d += ` L${x} ${y}`; return; }
      const py = pts[i - 1], mid = (py + y) / 2, w = i % 2 ? 16 : -10;
      d += ` C${x} ${py + 80} ${x + w} ${mid - 60} ${x + w} ${mid} S${x} ${y - 80} ${x} ${y}`;
    });
    d += ` L${x} ${H2 - 60}`;
    track.setAttribute("d", d); draw.setAttribute("d", d);
    total = draw.getTotalLength();
    draw.style.strokeDasharray = total; draw.style.strokeDashoffset = total;
    samples = []; for (let l = 0; l <= total; l += 12) samples.push([l, draw.getPointAtLength(l).y]);
    ng.innerHTML = pts.map(y => `<circle class="node" cx="${x}" cy="${y}" r="6"/><path d="M${x + 9} ${y} h12" stroke="var(--cobalt)" stroke-width="2" opacity=".0" class="tick"/>`).join("");
    nodes = pts; update();
  }
  function update() {
    if (!total) return;
    const hr = home.getBoundingClientRect();
    const yv = innerHeight * .62 - hr.top;
    let len = 0;
    for (const [l, y] of samples) { if (y <= yv) len = l; else break; }
    draw.style.strokeDashoffset = total - len;
    const p = draw.getPointAtLength(len); head.setAttribute("cx", p.x); head.setAttribute("cy", p.y);
    const cs = $$("circle.node", ng), ts = $$(".tick", ng);
    nodes.forEach((y, i) => { const on = y <= yv; cs[i].classList.toggle("on", on); ts[i].setAttribute("opacity", on ? 1 : 0); });
  }
  if (RM) { draw.style.display = "none"; head.style.display = "none"; }
  ScrollTrigger.addEventListener("refresh", build);
  cleanups.push(() => ScrollTrigger.removeEventListener("refresh", build));
  ScrollTrigger.create({ trigger: home, start: "top bottom", end: "bottom top", onUpdate: RM ? null : update });
  build();
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
}


/* ================= VOICE-HERO ================= */
function voiceHero() {
  const sec = $("#vh"); if (!sec) return;
  const cv = $("#vhGlow"), svg = $("#vhEq"), mic = $("#vhMic"), sil = $("#vhSil");
  const NS = "http://www.w3.org/2000/svg";
  const glowImg = new Image(); glowImg.src = "media/glow.png";
  // 3-Slice-Verlauf: oben verankert, Mitte gedehnt, unten verankert, 40px weiche Naht
  function drawGlow() {
    const w = sec.clientWidth, h = sec.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px";
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!glowImg.complete || !glowImg.naturalWidth) return;
    const iw = 745, ih = 194, T = 64, B = 194 - 112, s = w / iw;
    const topH = T * s, botH = (ih - B) * s, midH = Math.max(0, h - topH - botH);
    g.drawImage(glowImg, 0, 0, iw, T, 0, 0, w, topH);
    g.drawImage(glowImg, 0, T, iw, B - T, 0, topH, w, midH);
    // unterer Teil mit weicher Naht
    const off = document.createElement("canvas"); off.width = w; off.height = botH + 40;
    const o = off.getContext("2d");
    o.drawImage(glowImg, 0, B - 40 / s, iw, ih - B + 40 / s, 0, 0, w, botH + 40);
    o.globalCompositeOperation = "destination-in";
    const gr = o.createLinearGradient(0, 0, 0, botH + 40); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(40 / (botH + 40), "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,1)");
    o.fillStyle = gr; o.fillRect(0, 0, w, botH + 40);
    g.drawImage(off, 0, h - botH - 40);
  }
  glowImg.onload = drawGlow;
  // Equalizer
  let cols = [], dot = 6, gap = 3, W = 0, Hh = 0, headX = 0;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(",")})`;
  const CY = [70, 220, 236], PALE = [208, 246, 250];
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function buildEq() {
    W = sec.clientWidth; Hh = sec.clientHeight;
    const small = W < 700; dot = small ? 4 : 6; gap = small ? 2.5 : 3;
    const pitch = dot + gap, n = Math.floor(W / pitch) + 1, R = rng(7);
    svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`); svg.setAttribute("width", W); svg.setAttribute("height", Hh);
    svg.textContent = "";
    headX = sil.getBoundingClientRect().left - sec.getBoundingClientRect().left + sil.clientWidth * .62;
    const horizon = Hh * (small ? .78 : .74);
    cols = [];
    const frag = document.createDocumentFragment();
    let total = 0;
    for (let c = 0; c < n; c++) {
      const x = c * pitch;
      const d = (x - headX) / W;
      const env = Math.exp(-(d * d) / .09);
      const rest = Math.max(2, Math.round((small ? 5 : 7) + env * (small ? 14 : 22) * (.55 + .45 * Math.sin(c * .37) * Math.sin(c * .11 + 1)) + R() * 4));
      const base = horizon + d * 40 + Math.sin(c * .05) * 6; // geneigte Grundlinie
      const maxRows = rest + 4, rects = [];
      for (let r = 0; r < maxRows; r++) {
        const el = document.createElementNS(NS, "rect");
        const y = base - r * pitch;
        el.setAttribute("x", x); el.setAttribute("y", y.toFixed(1)); el.setAttribute("width", dot); el.setAttribute("height", dot);
        const tr = Math.min(1, r / 26);
        el.setAttribute("fill", mix(CY, PALE, tr));
        const fade = Math.min(1, (r + 1) / 4); // unten in den hellen Schein
        el.setAttribute("opacity", r < rest ? (.95 * fade).toFixed(2) : "0");
        el.dataset.o = (.95 * fade).toFixed(2);
        frag.appendChild(el); rects.push(el); total++;
      }
      cols.push({ x, rest, rects, shown: rest, delay: Math.abs(x - headX) / W * .35, ph: R() * 6.28 });
    }
    svg.appendChild(frag);
    svg.dataset.dots = total;
  }
  // Sprechrhythmus als reine Funktion der Zeit
  const R2 = rng(42), phrases = []; let tt = 0;
  while (tt < 600) { const d = 1.6 + R2() * 1.2, p = .2 + R2() * .3, syl = []; for (let k = 0; k < Math.ceil(d * 6); k++) syl.push(.35 + R2() * .65); phrases.push([tt, d, syl]); tt += d + p; }
  const LOOP = tt;
  function level(t) {
    if (t < 0) return 0;
    t %= LOOP;
    let lo = 0, hi = phrases.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (phrases[m][0] <= t) lo = m; else hi = m - 1; }
    const [s0, d, syl] = phrases[lo], u = t - s0;
    if (u > d) return 0;
    const pe = Math.min(1, u / .12, (d - u) / .18);
    const sp = u * 6, k = Math.floor(sp), f = sp - k;
    return pe * syl[k % syl.length] * Math.pow(Math.sin(Math.PI * f), 1.4);
  }
  function frame(t) {
    for (const c of cols) {
      const tl = t - c.delay;
      const band = .55 + .45 * Math.sin(c.x * .013 + tl * 1.3 + c.ph + Math.sin(c.x * .004 + tl * .6) * 1.5);
      const extra = Math.round(4 * level(tl) * band);
      const target = c.rest + extra;
      if (target !== c.shown) {
        for (let r = Math.min(target, c.shown); r < Math.max(target, c.shown); r++) c.rects[r].setAttribute("opacity", r < target ? c.rects[r].dataset.o : "0");
        c.shown = target;
      }
    }
    const lv = level(t);
    mic.style.boxShadow = `0 0 0 ${2 + lv * 9}px rgba(70,220,236,${.18 + lv * .35}), 0 0 ${8 + lv * 26}px rgba(70,220,236,${.25 + lv * .5})`;
  }
  const setup = () => { drawGlow(); buildEq(); };
  if (sil.complete) setup(); else sil.addEventListener("load", setup, { once: true });
  setup();
  const ro = new ResizeObserver(() => { setup(); }); ro.observe(sec); cleanups.push(() => ro.disconnect());
  if (RM || !hasG) return;
  // Einstieg ca. 1,6 s
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from("#vh-h .l", { y: 26, opacity: 0, duration: 1, stagger: .12 }, 0)
    .from(".vh-sub,.vh-cta", { y: 18, opacity: 0, duration: .9, stagger: .1 }, .25)
    .from(svg, { opacity: 0, duration: 1.2 }, .2)
    .from(sil, { y: 14, opacity: 0, duration: 1.3 }, .2)
    .from(".vc-agent", { x: -40, opacity: 0, duration: 1 }, .6)
    .from(".vc-chat", { x: 40, opacity: 0, duration: 1 }, .7);
  if (!window.__hqHdr) { window.__hqHdr = 1; gsap.from("#hdr", { y: -14, opacity: 0, duration: .8, ease: "power3.out", clearProps: "all" }); }
  // Zeitquelle: lange Web Animation, Sprache startet nach ca. 1,1 s
  const clock = sec.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1e9 });
  let raf, vis = true;
  const io = new IntersectionObserver(es => vis = es[0].isIntersecting); io.observe(sec);
  const loop = () => { if (vis) frame((clock.currentTime || 0) / 1000 - 1.1); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  window.__hqVoiceFrame = t => frame(t);
  cleanups.push(() => { cancelAnimationFrame(raf); clock.cancel(); io.disconnect(); tl.kill(); });
}

/* ================= KATALOG ================= */
const cat = { q: "", area: "", branche: "", mine: false, view: "cards", page: 1, preset: null };
try { Object.assign(cat, JSON.parse(sessionStorage.getItem("hq-cat") || "{}")); } catch (e) { }
const PER = 12;
function catHTML() {
  return `<section class="phead"><div class="wrap">
      <p class="eyebrow">KI-Agenten-Katalog</p>
      <h1 data-kin>100 KI-Agenten für Ihr Büro</h1>
      <p class="reveal" style="max-width:40em">Jeder Agent hat eine feste Nummer, eine klar umrissene Aufgabe und eine Person, die das Ergebnis prüft. Wählen Sie einzeln oder kombiniert, eine Anfrage ist unverbindlich.</p>
    </div>
    <div class="mosaic" aria-hidden="true">${H.BEREICHE.map(b => `<figure>${img(b.key)}<figcaption>${esc(b.name)}</figcaption></figure>`).join("")}</div></section>
    <div class="tools"><div class="wrap">
      <div class="trow">
        <label class="search"><span class="sr">Agenten durchsuchen</span>${ICO.search}<input type="search" id="q" placeholder="Suchen: Anruf, Offerte, E-Mail, Rechnung oder Nummer" value="${esc(cat.q)}" autocomplete="off"></label>
        <label class="sr" for="fb">Branche</label>
        <select class="sel" id="fb"><option value="">Alle Branchen</option>${H.BUEROARTEN.map(b => `<option value="${esc(b.name)}" ${cat.branche === b.name ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select>
        <button class="tog" id="fmine" aria-pressed="${cat.mine}">Meine Auswahl</button>
        <button class="tog" disabled title="Noch keine Videos veröffentlicht">Mit Video (0)</button>
        <div class="seg" role="group" aria-label="Ansicht">
          <button data-view="cards" aria-pressed="${cat.view === "cards"}">Karten</button><button data-view="list" aria-pressed="${cat.view === "list"}">Liste</button><button data-view="group" aria-pressed="${cat.view === "group"}">Nach Bereich</button>
        </div>
      </div>
      <div class="areas" id="areas" role="group" aria-label="Bereiche"></div>
    </div></div>
    <div class="wrap"><div id="abanner"></div><div class="rinfo"><span id="rcount" aria-live="polite"></span><span id="rpreset"></span></div><div id="results"></div><nav class="pager" id="pager" aria-label="Seiten"></nav></div>`;
}
function catFilter(ignoreArea) {
  let list = H.suche(cat.q);
  if (cat.preset) list = list.filter(a => cat.preset.ids.includes(a.id));
  if (cat.branche) list = list.filter(a => a.branchen.includes(cat.branche));
  if (cat.mine) list = list.filter(a => sel.ids.includes(a.id));
  if (!ignoreArea && cat.area) list = list.filter(a => a.bereichKey === cat.area);
  return list;
}
function cardHTML(a) {
  return `<article class="card tilt">
    <div class="ct"><span class="no num">${a.id}</span><div class="gl">${glyph(a)}</div></div>
    <div class="mid"><span class="ar">${esc(a.bereich)}</span><h3>${esc(a.name)}</h3></div>
    <p>${esc(a.aufgabe)}</p>
    <div class="acts"><a href="#agent-${a.slug}" data-vt aria-label="Details zu Nr. ${a.id} ${esc(a.name)}">Details${ARR}</a>
      <button class="pick" data-pick="${a.id}" aria-label="Nr. ${a.id} ${esc(a.name)} auswählen">${CK}<span class="t">Auswählen</span></button></div>
  </article>`;
}
function catRender(animate) {
  try { sessionStorage.setItem("hq-cat", JSON.stringify(cat)); } catch (e) { }
  const base = catFilter(true), list = catFilter(false);
  $("#areas").innerHTML = `<button data-area="" aria-pressed="${!cat.area}">Alle <span class="c num">${base.length}</span></button>` +
    H.BEREICHE.map(b => { const n = base.filter(a => a.bereichKey === b.key).length; return `<button data-area="${b.key}" aria-pressed="${cat.area === b.key}" ${n ? "" : "disabled"}>${esc(b.name)} <span class="c num">${n}</span></button>`; }).join("");
  $("#rcount").textContent = list.length === 100 ? "Alle 100 Agenten" : `${list.length} von 100 Agenten`;
  $("#rpreset").innerHTML = cat.preset ? `<button class="chip" id="clrPreset">Vorauswahl: ${esc(cat.preset.label)} ${ICO.x}</button>` : "";
  const res = $("#results"), pager = $("#pager");
  const ab = H.BEREICHE.find(b => b.key === cat.area);
  $("#abanner").innerHTML = ab ? `<div class="abanner">${img(ab.key)}<div><span>Bereich</span><h2>${esc(ab.name)}</h2><p>Geprüft von: ${esc(ab.verantwortlich)}</p></div></div>` : "";
  if (!list.length) {
    res.innerHTML = `<div class="empty"><h2 style="font-size:1.6rem">Keine Treffer</h2><p class="mute">Versuchen Sie einen anderen Begriff oder setzen Sie die Filter zurück. Oder beschreiben Sie uns Ihre Aufgabe direkt.</p>
      <div class="ctas"><button class="btn" id="reset">Filter zurücksetzen</button><a class="btn ghost" href="#anfrage" data-mode="angebot">Individuelle Anfrage</a></div></div>`;
    pager.innerHTML = ""; syncSel(); return;
  }
  if (cat.view === "group") {
    res.innerHTML = H.BEREICHE.map(b => { const g = list.filter(a => a.bereichKey === b.key); return g.length ? `<div class="grp"><h2>${esc(b.name)} <small class="num">${g.length}</small></h2><div class="grid">${g.map(cardHTML).join("")}</div></div>` : ""; }).join("");
    pager.innerHTML = "";
  } else {
    const pages = Math.ceil(list.length / PER); cat.page = Math.min(Math.max(1, cat.page), pages);
    const slice = list.slice((cat.page - 1) * PER, cat.page * PER);
    res.innerHTML = `<div class="grid ${cat.view === "list" ? "list" : ""}">${slice.map(cardHTML).join("")}</div>`;
    pager.innerHTML = pages > 1 ? `<button data-pg="${cat.page - 1}" ${cat.page === 1 ? "disabled" : ""} aria-label="Vorherige Seite">${ICO.prev}</button>` +
      Array.from({ length: pages }, (_, i) => `<button data-pg="${i + 1}" ${i + 1 === cat.page ? 'aria-current="page"' : ""} aria-label="Seite ${i + 1}">${i + 1}</button>`).join("") +
      `<button data-pg="${cat.page + 1}" ${cat.page === pages ? "disabled" : ""} aria-label="Nächste Seite">${ICO.next}</button>` : "";
  }
  syncSel();
  initCardFx(res);
  if (animate && !RM && hasG) gsap.fromTo($$(".card", res).slice(0, 24), { opacity: 0, y: 26, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .5, stagger: .035, ease: "power3.out", clearProps: "transform" });
}
function initCardFx(root) {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("paused", !e.isIntersecting)));
  $$(".gl", root).forEach(g => io.observe(g));
  cleanups.push(() => io.disconnect());
  if (!FINE || RM || !hasG) return;
  $$(".tilt", root).forEach(c => {
    c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      gsap.to(c, { rotateY: px * 6, rotateX: -py * 6, transformPerspective: 900, duration: .4, ease: "power2.out" }); });
    c.addEventListener("pointerleave", () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .6, ease: "power3.out" }));
  });
}
function initCat() {
  catRender(true);
  if (!RM && hasG) gsap.from(".mosaic figure", { opacity: 0, y: 60, rotate: (i) => (i % 2 ? 3 : -3), duration: 1, stagger: .06, ease: "power3.out", delay: .15 });
  let t;
  $("#q").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { cat.q = e.target.value; cat.page = 1; catRender(true); }, 140); });
  $("#fb").addEventListener("change", e => { cat.branche = e.target.value; cat.page = 1; catRender(true); });
  $("#fmine").addEventListener("click", e => { cat.mine = !cat.mine; e.currentTarget.setAttribute("aria-pressed", cat.mine); cat.page = 1; catRender(true); });
  $$("[data-view]").forEach(b => b.addEventListener("click", () => { cat.view = b.dataset.view; $$("[data-view]").forEach(x => x.setAttribute("aria-pressed", x === b)); catRender(true); }));
  $("#main").addEventListener("click", e => {
    const ar = e.target.closest("[data-area]"); if (ar) { cat.area = ar.dataset.area; cat.page = 1; catRender(true); return; }
    const pg = e.target.closest("[data-pg]"); if (pg && !pg.disabled) { cat.page = +pg.dataset.pg; catRender(true); scrollToEl($(".rinfo")); return; }
    if (e.target.closest("#reset")) { Object.assign(cat, { q: "", area: "", branche: "", mine: false, page: 1, preset: null }); $("#q").value = ""; $("#fb").value = ""; $("#fmine").setAttribute("aria-pressed", false); catRender(true); return; }
    if (e.target.closest("#clrPreset")) { cat.preset = null; catRender(true); }
  });
}

/* ================= DETAIL ================= */
function detailHTML(a) {
  const i = A.indexOf(a), prev = A[(i + 99) % 100], next = A[(i + 1) % 100];
  const rel = a.verwandt.map(id => H.byId[id]);
  return `<section class="dhead"><div class="wrap">
    <nav class="crumbs" aria-label="Pfad"><a href="#start">Start</a><span aria-hidden="true">/</span><a href="#ki-agenten">KI-Agenten</a><span aria-hidden="true">/</span><span aria-current="page">Nr. ${a.id}</span></nav>
    <div class="dgrid">
      <div>
        <span class="dno num" style="view-transition-name:vt-no">${a.id}</span>
        <h1 class="dt" style="view-transition-name:vt-title">${esc(a.name)}</h1>
        <p class="dar">${esc(a.bereich)}</p>
        <p class="dtask">${esc(a.aufgabe)}</p>
        <div class="dacts">
          <button class="btn cobalt mag" data-pick="${a.id}" data-lbl="Zur Auswahl hinzufügen"><span class="t">Zur Auswahl hinzufügen</span></button>
          <a class="btn ghost" href="#anfrage" data-mode="beratung" data-addcur="${a.id}">Beratung anfragen</a>
          <a class="btn ghost" href="#anfrage" data-mode="angebot" data-addcur="${a.id}">Angebot anfordern</a>
        </div>
      </div>
      <div class="dflow on-dark" id="dflow">${img(a.bereichKey, "dbg")}<div class="light"></div>
        <div class="gl" style="view-transition-name:vt-gl">${glyph(a)}</div>
        <ol>
          <li class="on"><span class="k">1</span><div><b>Eingabe</b><p>${esc(a.eingabe)}</p></div></li>
          <li><span class="k">2</span><div><b>Verarbeitung</b><p>${esc(a.aufgabe)}</p></div></li>
          <li><span class="k">3</span><div><b>Ergebnis</b><p>${esc(a.ergebnis)}</p></div></li>
          <li class="warn"><span class="k">4</span><div><b>Sonderfall</b><p>${esc(a.sonderfall)}</p></div></li>
        </ol>
        <div class="nav2"><button class="ib" id="fPrev" aria-label="Vorheriger Schritt">${ICO.prev}</button><button class="ib" id="fNext" aria-label="Nächster Schritt">${ICO.next}</button><span class="cap">Interaktiver Ablauf · Beispieldaten. Video folgt in Phase 2.</span></div>
      </div>
    </div>
  </div></section>
  <section><div class="wrap dsecs">
    <div class="dsec reveal"><h2>Benötigte Daten und Anbindungen</h2><div class="chips">${a.quellen.map(q => `<span class="chip">${esc(q)}</span>`).join("")}</div>
      <p>Ob und wie diese Quellen bei Ihnen angebunden werden können, prüfen wir im Kennenlernen. Nicht jede Anbindung besteht bereits.</p></div>
    <div class="dsec reveal"><h2>Grenzen und Verantwortung</h2><p>${esc(a.sonderfall)}</p><p style="margin-top:10px"><strong>Prüft und entscheidet:</strong> ${esc(a.verantwortlich)}. Der Agent bereitet vor, er trifft keine verbindlichen Entscheidungen.</p></div>
    ${a.branchen.length ? `<div class="dsec wide reveal"><h2>Typisch für</h2><div class="chips">${a.branchen.map(b => `<span class="chip">${esc(b)}</span>`).join("")}</div></div>` : ""}
    <div class="dsec wide reveal"><h2>Passt gut zusammen</h2><p style="margin-bottom:16px">Diese Agenten ergänzen Nr. ${a.id} fachlich, etwa weil sie im selben Ablauf vorher oder nachher arbeiten.</p>
      <div class="rel">${rel.map(cardHTML).join("")}</div>
      <div style="margin-top:16px"><button class="btn" data-add="${[a.id, ...a.verwandt].join(",")}">Alle ${rel.length + 1} gemeinsam auswählen</button></div></div>
  </div></section>
  <div class="wrap pn"><a href="#agent-${prev.slug}"><small>Vorheriger · Nr. ${prev.id}</small><b>${esc(prev.name)}</b></a><a href="#agent-${next.slug}" style="text-align:right"><small>Nächster · Nr. ${next.id}</small><b>${esc(next.name)}</b></a></div>`;
}
function initDetail(r) {
  const lis = $$("#dflow li"); let i = 0, timer;
  const show = n => { i = Math.max(0, Math.min(3, n)); lis.forEach((l, k) => l.classList.toggle("on", k <= i)); };
  $("#fNext").addEventListener("click", () => { clearInterval(timer); show(i + 1); });
  $("#fPrev").addEventListener("click", () => { clearInterval(timer); show(i - 1); });
  if (!RM) { timer = setInterval(() => { if (i >= 3) clearInterval(timer); else show(i + 1); }, 1800); cleanups.push(() => clearInterval(timer)); }
  else show(3);
  $$("[data-addcur]").forEach(b => b.addEventListener("click", () => { if (!sel.ids.includes(b.dataset.addcur)) { sel.ids = sortIds([...sel.ids, b.dataset.addcur]); saveSel(); } }));
  initCardFx($("#main"));
  if (!RM && hasG) {
    gsap.fromTo(".dbg", { scale: 1.15, opacity: 0 }, { scale: 1, opacity: .28, duration: 1.4, ease: "power3.out" });
    gsap.from(".dtask,.dar,.dacts", { opacity: 0, y: 20, duration: .6, stagger: .08, delay: .25, ease: "power3.out" });
    gsap.from("#dflow li", { opacity: 0, x: 30, duration: .5, stagger: .08, delay: .3, ease: "power3.out", clearProps: "opacity,transform" });
  }
}

/* ================= ANFRAGE ================= */
const anfrage = { mode: "angebot", step: "form", data: {}, sending: false, ref: null, key: null, live: false };
const AF = ["name", "firma", "weg", "email", "telefon", "nachricht", "rueckruf", "systeme", "umfang", "start", "budget", "wdart", "wdurl", "wdziele", "individuell", "ds"];
function anfrageHTML() {
  return `<section class="phead"><div class="wrap"><p class="eyebrow">Anfrage</p><h1 data-kin>Unverbindlich anfragen</h1>
    <p class="reveal">Keine Anmeldung, kein Kaufabschluss. Name und ein Kontaktweg genügen für unsere Rückmeldung.</p></div></section>
    <div class="wrap formwrap"><div>
      <div class="tabs" role="tablist" aria-label="Art der Anfrage">
        <button role="tab" data-amode="angebot" aria-selected="${anfrage.mode === "angebot"}">Angebot anfordern</button>
        <button role="tab" data-amode="beratung" aria-selected="${anfrage.mode === "beratung"}">Beratung anfragen</button>
      </div>
      <div id="aform"></div>
    </div>
    <aside class="side">
      <div class="box"><h3>Ihre Auswahl</h3><ul class="picked" id="picked"></ul><a class="tlink" href="#ki-agenten">Weitere Agenten wählen</a></div>
      <div class="box dark"><h3>Lieber direkt?</h3><p style="color:#cfd5e0;margin-bottom:12px">Telefon <a class="num" href="${esc(C.telefonLink)}">${esc(C.telefon)}</a></p>
        <button class="btn ghost sm" id="waOpen" aria-expanded="false" aria-controls="waBox">Per WhatsApp schreiben</button>
        <div class="wa" id="waBox" hidden><label class="sr" for="waText">Nachricht für WhatsApp</label>
          <textarea id="waText" rows="3" style="border-radius:8px;padding:10px;background:#ffffff14;color:#fff;border:1px solid #ffffff33">Hallo, ich interessiere mich für Ihre Leistungen und bitte um eine kurze Rückmeldung.</textarea>
          <a class="btn cobalt sm" id="waGo" href="#" target="_blank" rel="noopener">WhatsApp öffnen${ARR}</a>
          <small style="color:#a8b0bd">Bitte keine sensiblen Angaben per WhatsApp senden.</small></div></div>
    </aside></div>`;
}
function renderPicked() {
  const ul = $("#picked"); if (!ul) return;
  ul.innerHTML = (sel.wd ? `<li><b>WD</b><span>Webdesign</span><button data-wd-toggle aria-label="Webdesign entfernen">${ICO.x}</button></li>` : "") +
    sel.ids.map(id => `<li><b class="num">${id}</b><span>${esc(H.byId[id].name)}</span><button data-rmp="${id}" aria-label="Nr. ${id} entfernen">${ICO.x}</button></li>`).join("") ||
    `<li><span class="mute">Noch nichts ausgewählt. Das ist kein Problem: Beschreiben Sie Ihr Anliegen einfach im Formular.</span></li>`;
  if (anfrage.step === "form" && anfrage.mode === "angebot") { const w = $("#wdfs"); if (w) w.hidden = !sel.wd; const ind = $("#indfs"); if (ind) ind.hidden = !!(sel.ids.length || sel.wd); }
}
const f = (id, label, type = "text", extra = "", hint = "") => `<div class="f"><label for="${id}">${label}</label>${hint ? `<span class="hint" id="${id}-h">${hint}</span>` : ""}
  ${type === "textarea" ? `<textarea id="${id}" name="${id}" ${extra}></textarea>` : `<input id="${id}" name="${id}" type="${type}" ${extra}>`}<span class="err" id="${id}-e"></span></div>`;
function formHTML() {
  const ang = anfrage.mode === "angebot";
  return `<form class="fcard" id="frm" novalidate>
    <h2>${ang ? "Angebot anfordern" : "Beratung anfragen"}</h2>
    <p class="mute" style="margin-bottom:24px">${ang ? "Sie erhalten ein schriftliches Angebot. Eine Anfrage löst keine Bestellung aus." : "Wir melden uns und besprechen mit Ihnen, was sich vereinfachen lässt. Eine Vorauswahl ist nicht nötig."}</p>
    ${ang ? `
      <fieldset class="fs" id="indfs"><legend>Individuelles Projekt beschreiben</legend>${f("individuell", "Was soll Ihre Lösung leisten?", "textarea", 'maxlength="2000"', "Sie haben noch nichts ausgewählt. Beschreiben Sie Ihr Vorhaben in eigenen Worten.")}</fieldset>
      <fieldset class="fs" id="wdfs"><legend>Webdesign-Briefing</legend>
        <div class="f"><span class="lb" id="wdart-l">Art des Projekts</span><div class="radios" role="radiogroup" aria-labelledby="wdart-l">
          ${["Neue Website", "Relaunch", "Landingpage"].map((x, i) => `<label><input type="radio" name="wdart" id="wdart${i}" value="${x}">${x}</label>`).join("")}</div></div>
        ${f("wdurl", "Bestehende Website (optional)", "url", 'maxlength="200" placeholder="https://"')}
        ${f("wdziele", "Ziele, Umfang und gewünschte Funktionen", "textarea", 'maxlength="2000"', "Zum Beispiel: mehr Anfragen, Terminbuchung, zwei Sprachen, etwa acht Seiten.")}
      </fieldset>
      <fieldset class="fs"><legend>Rahmen</legend>
        ${f("systeme", "Welche Software nutzen Sie heute? (optional)", "text", 'maxlength="300" placeholder="z. B. E-Mail-Programm, Warenwirtschaft, Kalender"')}
        <div class="two">${f("umfang", "Umfang (optional)", "text", 'maxlength="200" placeholder="z. B. 3 Standorte, 12 Mitarbeitende"')}${f("start", "Wunschstart (optional)", "month")}</div>
        <div class="f"><label for="budget">Budgetrahmen (optional)</label><select id="budget" name="budget"><option value="">Keine Angabe</option><option>bis 5.000 €</option><option>5.000 bis 15.000 €</option><option>15.000 bis 40.000 €</option><option>über 40.000 €</option></select></div>
      </fieldset>` : `
      <fieldset class="fs"><legend>Ihr Anliegen</legend>${f("nachricht", "Was möchten Sie vereinfachen?", "textarea", 'maxlength="2000" required aria-required="true"')}
        <div class="f"><label for="rueckruf">Gewünschte Rückrufzeit (optional)</label><select id="rueckruf" name="rueckruf"><option value="">Egal</option><option>Vormittags (8 bis 12 Uhr)</option><option>Mittags (12 bis 14 Uhr)</option><option>Nachmittags (14 bis 18 Uhr)</option></select></div>
        ${C.kalenderLink ? `<p><a class="tlink" href="${esc(C.kalenderLink)}" target="_blank" rel="noopener">Oder direkt einen Termin wählen</a></p>` : ""}
      </fieldset>`}
    <fieldset class="fs"><legend>Kontakt</legend>
      <div class="two">${f("name", "Name", "text", 'maxlength="120" autocomplete="name" required aria-required="true"')}${f("firma", "Firma (optional)", "text", 'maxlength="160" autocomplete="organization"')}</div>
      <div class="f"><span class="lb" id="weg-l">Wie sollen wir Sie erreichen?</span><div class="radios" role="radiogroup" aria-labelledby="weg-l">
        <label><input type="radio" name="weg" id="weg0" value="email" checked>E-Mail</label><label><input type="radio" name="weg" id="weg1" value="telefon">Rückruf</label></div></div>
      ${f("email", "E-Mail", "email", 'maxlength="160" autocomplete="email"')}
      ${f("telefon", "Telefonnummer", "tel", 'maxlength="40" autocomplete="tel"')}
      ${ang ? f("nachricht", "Nachricht (optional)", "textarea", 'maxlength="2000"') : ""}
      <div class="hp" aria-hidden="true"><label for="website2">Bitte leer lassen</label><input id="website2" name="website2" tabindex="-1" autocomplete="off"></div>
      <label class="chk"><input type="checkbox" id="ds" name="ds" required aria-required="true"><span>Ich habe die <a class="tlink" href="#datenschutz">Datenschutzhinweise</a> gelesen. Meine Angaben werden nur zur Bearbeitung dieser Anfrage verwendet.</span></label>
      <span class="err" id="ds-e" style="color:#b3261e;font-size:.88rem"></span>
    </fieldset>
    <button class="btn cobalt mag" type="submit">Zusammenfassung prüfen${ARR}</button>
  </form>`;
}
const val = id => { const e = document.getElementById(id); if (!e) return ""; if (e.type === "checkbox") return e.checked; return e.value.trim(); };
function collect() {
  const d = {};
  AF.forEach(k => { if (k === "weg" || k === "wdart") { const c = document.querySelector(`input[name=${k}]:checked`); d[k] = c ? c.value : ""; } else d[k] = val(k); });
  return d;
}
function restore(d) {
  Object.entries(d || {}).forEach(([k, v]) => {
    if (k === "weg" || k === "wdart") { const c = document.querySelector(`input[name=${k}][value="${CSS.escape(v || "")}"]`); if (c) c.checked = true; return; }
    const e = document.getElementById(k); if (!e) return; if (e.type === "checkbox") e.checked = !!v; else e.value = v || "";
  });
}
function weg() {
  const w = (document.querySelector("input[name=weg]:checked") || {}).value;
  const e = $("#email").closest(".f"), t = $("#telefon").closest(".f");
  e.querySelector("label").textContent = w === "email" ? "E-Mail" : "E-Mail (optional)";
  t.querySelector("label").textContent = w === "telefon" ? "Telefonnummer" : "Telefonnummer (optional)";
}
function validate(d) {
  const errs = {};
  if (!d.name || d.name.length < 2) errs.name = "Bitte geben Sie Ihren Namen an.";
  if (d.weg === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errs.email = "Bitte geben Sie eine gültige E-Mail-Adresse an.";
  if (d.email && d.weg !== "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errs.email = "Diese E-Mail-Adresse scheint unvollständig.";
  if (d.weg === "telefon" && !/^[+\d][\d\s/()-]{5,}$/.test(d.telefon)) errs.telefon = "Bitte geben Sie eine Rückrufnummer an.";
  if (anfrage.mode === "beratung" && (!d.nachricht || d.nachricht.length < 5)) errs.nachricht = "Beschreiben Sie kurz, was Sie vereinfachen möchten.";
  if (anfrage.mode === "angebot" && !sel.ids.length && !sel.wd && (!d.individuell || d.individuell.length < 5)) errs.individuell = "Beschreiben Sie Ihr Projekt oder wählen Sie Leistungen aus.";
  if (d.wdurl && !/^https?:\/\/[^\s]+\.[^\s]+/.test(d.wdurl)) errs.wdurl = "Bitte mit https:// angeben oder leer lassen.";
  if (!d.ds) errs.ds = "Bitte bestätigen Sie die Datenschutzhinweise.";
  return errs;
}
function showErrs(errs) {
  $$("#frm .err").forEach(e => { e.classList.remove("on"); e.textContent = ""; });
  $$("#frm [aria-invalid]").forEach(e => e.removeAttribute("aria-invalid"));
  Object.entries(errs).forEach(([k, m]) => {
    const e = $(`#${k}-e`); if (e) { e.textContent = m; e.classList.add("on"); e.style.display = "block"; }
    const inp = document.getElementById(k); if (inp) { inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", `${k}-e`); }
  });
  const first = Object.keys(errs)[0]; if (first) { const el = document.getElementById(first); el && el.focus(); if (!RM && hasG && el) gsap.fromTo(el.closest(".f") || el, { x: -6 }, { x: 0, duration: .4, ease: "elastic.out(1,.3)" }); }
}
function summary(d) {
  const L = [];
  L.push(`Anfrageart: ${anfrage.mode === "angebot" ? "Angebot anfordern" : "Beratung anfragen"}`);
  if (sel.ids.length || sel.wd) {
    L.push("", `Gewählte Leistungen (${sel.ids.length + (sel.wd ? 1 : 0)}):`);
    if (sel.wd) L.push("  · Webdesign");
    sel.ids.forEach(id => L.push(`  · Nr. ${id} ${H.byId[id].name} (${H.byId[id].bereich})`));
  }
  if (anfrage.mode === "angebot") {
    if (sel.wd) L.push("", "Webdesign-Briefing:", `  Art: ${d.wdart || "noch offen"}`, `  Bestehende Website: ${d.wdurl || "keine Angabe"}`, `  Ziele/Umfang: ${d.wdziele || "keine Angabe"}`);
    if (!sel.ids.length && !sel.wd) L.push("", "Individuelles Projekt:", d.individuell);
    L.push("", `Vorhandene Systeme: ${d.systeme || "keine Angabe"}`, `Umfang: ${d.umfang || "keine Angabe"}`, `Wunschstart: ${d.start || "keine Angabe"}`, `Budget: ${d.budget || "keine Angabe"}`);
  } else L.push("", "Was vereinfacht werden soll:", d.nachricht, `Rückrufzeit: ${d.rueckruf || "egal"}`);
  L.push("", `Name: ${d.name}`, `Firma: ${d.firma || "keine Angabe"}`, `Kontaktweg: ${d.weg === "email" ? "E-Mail" : "Rückruf"}`);
  if (d.email) L.push(`E-Mail: ${d.email}`); if (d.telefon) L.push(`Telefon: ${d.telefon}`);
  if (anfrage.mode === "angebot" && d.nachricht) L.push("", "Nachricht:", d.nachricht);
  return L.join("\n");
}
function briefing() {
  const L = [`Projektbriefing · ${C.firma}`, `Erstellt am ${new Date().toLocaleDateString("de-DE")}`, ""];
  if (sel.wd) L.push("Webdesign: ja");
  sel.ids.forEach(id => { const a = H.byId[id]; L.push(`Nr. ${a.id} ${a.name}`, `  Aufgabe: ${a.aufgabe}`, `  Daten: ${a.quellen.join(", ")}`, `  Prüft: ${a.verantwortlich}`, ""); });
  if (!sel.ids.length && !sel.wd) L.push("Noch keine Leistungen ausgewählt.");
  return L.join("\n");
}
function renderAForm() {
  const box = $("#aform");
  if (anfrage.step === "form") {
    box.innerHTML = formHTML(); restore(anfrage.data); weg(); renderPicked();
    $$("input[name=weg]").forEach(r => r.addEventListener("change", weg));
    $("#frm").addEventListener("input", () => { anfrage.data = collect(); snap(); });
    $("#frm").addEventListener("submit", e => {
      e.preventDefault();
      const d = collect(); anfrage.data = d; anfrage.hp = $("#website2") ? $("#website2").value : "";
      const errs = validate(d); showErrs(errs);
      if (Object.keys(errs).length) return;
      anfrage.step = "review"; renderAForm(); scrollToEl($(".formwrap"));
    });
  } else if (anfrage.step === "review") {
    box.innerHTML = `<div class="fcard"><h2>Bitte prüfen Sie Ihre Anfrage</h2><p class="mute" style="margin-bottom:16px">Sie können alles noch ändern.</p>
      <div class="sum" id="sumTxt"></div>
      <div class="ctas"><button class="btn cobalt mag" id="send">Anfrage senden${ARR}</button><button class="btn ghost" id="edit">Bearbeiten</button><button class="btn ghost sm" id="copyBrief">Projektbriefing kopieren</button></div></div>`;
    $("#sumTxt").textContent = summary(anfrage.data);
    $("#edit").addEventListener("click", () => { anfrage.step = "form"; renderAForm(); });
    $("#copyBrief").addEventListener("click", async () => { try { await navigator.clipboard.writeText(briefing()); toast("Projektbriefing kopiert"); } catch (e) { toast("Kopieren wurde vom Browser blockiert"); } });
    $("#send").addEventListener("click", e => sendAnfrage(e.currentTarget));
  } else {
    const d = anfrage.data;
    if (anfrage.live) {
      box.innerHTML = `<div class="fcard"><h2>Vielen Dank, Ihre Anfrage ist eingegangen.</h2>
        <p>Ihre Referenz lautet <b class="num">${esc(anfrage.ref)}</b>. Wir melden uns in der Regel innerhalb von zwei Werktagen${d.weg === "email" ? " per E-Mail" : " telefonisch"}.</p>
        ${d.weg === "email" && d.email ? `<p class="mute" style="margin-top:10px;font-size:.92rem">Eine kurze Eingangsbestätigung ohne Inhalte Ihrer Anfrage geht an ${esc(d.email)}.</p>` : ""}
        <p class="mute" style="margin-top:10px;font-size:.92rem">Eilig? Rufen Sie an: <a class="tlink num" href="${esc(C.telefonLink)}">${esc(C.telefon)}</a></p>
        <div class="ctas" style="margin-top:20px"><button class="btn" id="again">Neue Anfrage</button><a class="btn ghost" href="#ki-agenten">Zurück zum Katalog</a></div></div>`;
      $("#again").addEventListener("click", () => { anfrage.step = "form"; anfrage.data = {}; anfrage.key = null; renderAForm(); snap(); });
      if (!RM && hasG) gsap.from(box.firstElementChild, { opacity: 0, y: 24, duration: .5, ease: "power3.out" });
      return;
    }
    box.innerHTML = `<div class="fcard"><div class="notice"><strong>Testmodus: Diese Anfrage wurde nicht übertragen.</strong><br>Die Vorschau läuft ohne Server, Datenbank und Mailversand. Im Livebetrieb wird die Anfrage gespeichert und das Team per E-Mail benachrichtigt. Bitte melden Sie sich bis dahin telefonisch unter <a class="tlink num" href="${esc(C.telefonLink)}">${esc(C.telefon)}</a>.</div>
      <h2>So würde die Benachrichtigung aussehen</h2><p class="mute">Vorläufige Referenz <b class="num">${esc(anfrage.ref)}</b></p>
      <div class="mailprev"><div class="mh">An: Postfach von ${esc(C.firma)} (noch nicht konfiguriert)<br>Betreff: Neue Anfrage ${esc(anfrage.ref)} · ${anfrage.mode === "angebot" ? "Angebot" : "Beratung"}</div><pre id="mailTxt"></pre></div>
      ${d.weg === "email" && d.email ? `<p class="mute" style="margin-top:14px;font-size:.92rem">Eine kurze Eingangsbestätigung ohne Briefing-Inhalte ginge an ${esc(d.email)}.</p>` : ""}
      <div class="ctas" style="margin-top:20px"><button class="btn" id="again">Neue Anfrage</button><a class="btn ghost" href="#ki-agenten">Zurück zum Katalog</a></div></div>`;
    $("#mailTxt").textContent = summary(d);
    $("#again").addEventListener("click", () => { anfrage.step = "form"; anfrage.data = {}; renderAForm(); snap(); });
  }
  if (!RM && hasG) gsap.from(box.firstElementChild, { opacity: 0, y: 24, duration: .5, ease: "power3.out" });
  initCommonMag(box);
}
function newKey() { return "k-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10); }
async function sendAnfrage(btn) {
  if (anfrage.sending) return;
  const hp = anfrage.hp || "";
  const label = btn.innerHTML;
  anfrage.sending = true; btn.disabled = true; btn.textContent = "Wird gesendet …";
  const reset = () => { anfrage.sending = false; btn.disabled = false; btn.innerHTML = label; };
  const finish = (ref, live) => { anfrage.sending = false; anfrage.ref = ref; anfrage.live = live; anfrage.step = "done"; renderAForm(); scrollToEl($(".formwrap")); };
  if (C.testmodus || !C.apiEndpoint) {
    setTimeout(() => finish("HQ-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(), false), 700);
    return;
  }
  anfrage.key = anfrage.key || newKey(); // gleiche Kennung bei Wiederholung: keine Doppelanfragen
  const payload = { mode: anfrage.mode, ids: sel.ids.slice(), wd: !!sel.wd, data: { ...anfrage.data, ds: !!anfrage.data.ds }, website2: hp, key: anfrage.key };
  let res, out = {};
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
    res = await fetch(C.apiEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctl.signal });
    clearTimeout(t);
    out = await res.json().catch(() => ({}));
  } catch (err) {
    reset(); sendError("Die Verbindung ist fehlgeschlagen. Ihre Eingaben sind noch da, bitte versuchen Sie es erneut."); return;
  }
  if (res.ok && out.ok) { finish(out.ref, true); return; } // gespeichert; fehlender Mailversand ist nur für den Betreiber relevant
  reset();
  if (res.status === 422 && out.errors) { anfrage.step = "form"; renderAForm(); showErrs(out.errors); scrollToEl($(".formwrap")); return; }
  sendError(out.error || "Die Anfrage konnte nicht gesendet werden. Ihre Eingaben sind noch da, bitte versuchen Sie es erneut.");
}
function sendError(msg) {
  let n = $("#sendErr");
  if (!n) { n = document.createElement("div"); n.id = "sendErr"; n.className = "notice"; n.setAttribute("role", "alert"); n.style.marginTop = "16px"; $("#aform .fcard").appendChild(n); }
  n.innerHTML = `${esc(msg)}<br>Oder rufen Sie uns an: <a class="tlink num" href="${esc(C.telefonLink)}">${esc(C.telefon)}</a>`;
}
function initCommonMag(root) {
  if (!FINE || RM || !hasG) return;
  $$(".mag", root).forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,.4)" }));
  });
}
function initAnfrage() {
  if (anfrage.step === "done") { anfrage.step = "form"; anfrage.data = {}; }
  renderAForm();
  $$("[data-amode]").forEach(b => b.addEventListener("click", () => {
    if (anfrage.step === "form") anfrage.data = collect();
    anfrage.mode = b.dataset.amode; anfrage.step = "form";
    $$("[data-amode]").forEach(x => x.setAttribute("aria-selected", x === b)); renderAForm(); snap();
  }));
  $("#picked").addEventListener("click", e => { const r = e.target.closest("[data-rmp]"); if (r) removeId(r.dataset.rmp); });
  const waUpd = () => { $("#waGo").href = C.whatsapp + "?text=" + encodeURIComponent($("#waText").value.slice(0, 500)); };
  $("#waOpen").addEventListener("click", e => { const b = $("#waBox"); b.hidden = !b.hidden; e.currentTarget.setAttribute("aria-expanded", !b.hidden); waUpd(); });
  $("#waText").addEventListener("input", waUpd);
}

/* ================= KONTAKT / RECHTLICHES ================= */
function kontaktHTML() {
  return `<section class="phead"><div class="wrap"><p class="eyebrow">Kontakt</p><h1 data-kin>Sprechen wir über Ihr Vorhaben.</h1>
    <p class="reveal">Rufen Sie an, schreiben Sie per WhatsApp oder nutzen Sie das Anfrageformular. Eine Vorauswahl ist nicht nötig.</p></div></section>
    <section class="sec dark on-dark" style="padding-top:60px"><div class="wrap cband">
      <div><h2>Zwei Wege, ganz ohne Anmeldung.</h2><div class="ctas" style="margin-top:28px"><a class="btn cobalt mag" href="#anfrage" data-mode="beratung">Beratung anfragen${ARR}</a><a class="btn ghost mag" href="#anfrage" data-mode="angebot">Angebot anfordern</a></div></div>
      <div class="direct">${directLinks()}</div></div></section>`;
}
function legalHTML(which) {
  const T = '<span class="todo">Angabe fehlt, vor Veröffentlichung ergänzen</span>';
  const im = C.impressum;
  if (which === "impressum") return `<section class="phead"><div class="wrap"><h1>Impressum</h1></div></section><div class="wrap legal">
    <h2>Angaben gemäß § 5 DDG</h2><p>${esc(im.anbieter)}<br>${esc(C.firma)}<br>${esc(C.anschrift).replace(", ", "<br>")}</p>
    <h2>Rechtsform</h2><p>${esc(im.rechtsform)}</p>
    <h2>Kontakt</h2><p>Telefon: <span class="num">${esc(C.telefon)}</span><br>E-Mail: ${esc(C.email)}</p>
    <h2>Umsatzsteuer</h2><p>${im.ustId ? "USt-IdNr.: " + esc(im.ustId) : im.kleinunternehmer ? "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet (Kleinunternehmerregelung)." : T.replace("Angabe fehlt, vor Veröffentlichung ergänzen", "Bitte klären: USt-IdNr. oder Hinweis auf Kleinunternehmerregelung")}</p>
    <h2>Verantwortlich für den Inhalt</h2><p>${esc(im.vertreten)}, Anschrift wie oben</p>
    <div class="notice" style="margin-top:28px">Vor dem Livegang bitte rechtlich prüfen lassen.</div></div>`;
  return `<section class="phead"><div class="wrap"><h1>Datenschutz</h1></div></section><div class="wrap legal">
    <div class="notice">Entwurf: Die endgültigen Datenschutzhinweise werden für die tatsächliche Konfiguration (Hosting, Mailanbieter, Speicherfristen) erstellt und rechtlich geprüft.</div>
    <h2>Verantwortlicher</h2><p>${esc(im.anbieter)}, ${esc(C.anschrift)}<br>E-Mail: ${esc(C.email)} · Telefon: <span class="num">${esc(C.telefon)}</span></p>
    <h2>Was diese Website speichert</h2><p>Ihre Auswahl an Leistungen wird nur als Liste von Nummern in Ihrem Browser gespeichert und verfällt nach ${C.auswahlSpeicherTage} Tagen. Kontaktdaten werden nicht im Browser gespeichert und nicht in Adressen übertragen. Es sind keine Analyse- oder Werbedienste eingebunden.</p>
    <h2>Anfragen</h2><p>Angaben aus dem Anfrageformular werden ausschließlich zur Bearbeitung Ihrer Anfrage verwendet. Speicherort, Mailanbieter und Löschfristen: ${T}</p>
    <h2>Schriften</h2><p>Alle Schriften werden lokal von diesem Server geladen. Es werden dabei keine Daten an Dritte wie Google übertragen.</p></div>`;
}
function footerHTML() {
  return `<div class="wrap">
    <div><a class="brand" href="#start" aria-label="${esc(C.firma)}, zur Startseite">${$(".mono").outerHTML.replace('fill="#101722"', 'fill="#2349E6"')}<b>${esc(C.firma)}</b></a>
      <p style="margin-top:16px;max-width:30em">Websites und KI-Agenten für Unternehmen im deutschsprachigen Raum.</p></div>
    <div><h4>Leistungen</h4><ul><li><a href="#ki-agenten">KI-Agenten</a></li><li><a href="#webdesign">Webdesign</a></li><li><a href="#branchen">Branchen</a></li><li><a href="#ablauf">Ablauf</a></li></ul></div>
    <div><h4>Kontakt</h4><ul><li><a class="num" href="${esc(C.telefonLink)}">${esc(C.telefon)}</a></li><li><a href="${esc(C.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>${C.email ? `<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>` : ""}<li><a href="#kontakt">Kontaktseite</a></li><li><a href="#anfrage">Anfrage</a></li></ul></div>
    <div><h4>Rechtliches</h4><ul><li><a href="#impressum">Impressum</a></li><li><a href="#datenschutz">Datenschutz</a></li></ul></div>
    <p class="legal">© ${new Date().getFullYear()} ${esc(C.firma)} · Vorschau Phase 1 · Alle Beispielabläufe mit fiktiven Daten.</p></div>`;
}

/* ---------- Zustand über Neuladen der Vorschau ---------- */
function snap() { window.claude?.hot?.snapshot?.(() => ({ anfrage: { mode: anfrage.mode, step: anfrage.step === "done" ? "form" : anfrage.step, data: Object.fromEntries(Object.entries(anfrage.data).filter(([k]) => k !== "ds")) }, cat })); }

/* ---------- Start ---------- */
function start(d) {
  if (d && d.anfrage) Object.assign(anfrage, d.anfrage);
  if (d && d.cat) Object.assign(cat, d.cat);
  $$("[data-brand]").forEach(b => b.textContent = (innerWidth < 400 ? C.firma.replace("Unternehmens", "Unternehmens\u00AD") : C.firma)); // weiche Trennung nur auf sehr schmalen Handys
  $("#ftr").innerHTML = footerHTML();
  initLenis(); bindDrawer();
  $("#menubtn").addEventListener("click", e => { const n = $("#nav"); const o = n.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); });
  const hdr = $("#hdr"); addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 8), { passive: true });
  addEventListener("hashchange", navigate);
  addEventListener("resize", () => document.body.classList.toggle("has-bar", (sel.ids.length || sel.wd) && innerWidth <= 760));
  mqRM.addEventListener?.("change", () => location.reload());
  $("[data-skip]").addEventListener("click", e => { e.preventDefault(); $("#main").focus(); });
  render(parse());
  snap();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
