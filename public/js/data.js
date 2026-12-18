/* Eine typisierte Quelle für Agenten und Büroarten, aufgebaut aus den Originaldaten. */
(function () {
  const RAW = window.HQ_RAW, EX = window.HQ_EXAMPLES;
  const norm = s => s.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[-–_/&.,:;„“"()]+/g, " ").replace(/\s+/g, " ").trim();
  const slugify = s => norm(s).replace(/ /g, "-");

  const BEREICHE = [
    ["Empfang & Kundenservice", "empfang", "Kundenservice oder Empfang"],
    ["Postfach & Büroorganisation", "postfach", "Büroleitung oder Assistenz"],
    ["Vertrieb & Angebote", "vertrieb", "Vertrieb"],
    ["Dokumente & Wissen", "dokumente", "zuständige Sachbearbeitung"],
    ["Finanzen & Buchhaltung", "finanzen", "Buchhaltung"],
    ["Personal & Einarbeitung", "personal", "Personalstelle"],
    ["Einkauf & Logistik", "einkauf", "Einkauf oder Lager"],
    ["Projekte & Geschäftsführung", "projekte", "Projektleitung oder Geschäftsführung"],
    ["Marketing & Kommunikation", "marketing", "Marketing oder Redaktion"],
    ["IT & interne Dienste", "it", "IT-Support oder zuständige Fachstelle"]
  ].map(([name, key, verantwortlich]) => ({ name, key, verantwortlich }));
  const bereichByName = Object.fromEntries(BEREICHE.map(b => [b.name, b]));

  // Synonyme: Suchbegriff -> Wörter, die er zusätzlich findet
  const SYN = {
    anruf: "telefon telefonempfang rueckruf", anrufe: "telefon rueckruf", telefon: "anruf",
    offerte: "angebotsentwurf", kostenvoranschlag: "angebot", email: "postfach posteingang antwortentwuerfe mail",
    mail: "postfach email", brief: "post poststelle schreiben", termin: "kalender terminfindung", rechnung: "rechnungseingang beleg",
    beleg: "rechnung", mahnung: "zahlungserinnerung", whatsapp: "messenger chat", chat: "messenger website chat",
    bewerbung: "bewerber personal", lieferung: "lieferant liefer", ticket: "support it", vertrag: "vertragsuebersicht laufzeiten"
  };

  const BUEROARTEN = RAW.bueroarten.map(([name, ablauf, ids]) => ({ name, slug: slugify(name), ablauf, ids }));

  const AGENTEN = RAW.agenten.map(([id, bereich, name, quellen, aufgabe]) => {
    const ex = EX[id] || ["", "", ""];
    const branchen = BUEROARTEN.filter(b => b.ids.includes(id)).map(b => b.name);
    return {
      id, bereich, bereichKey: bereichByName[bereich].key, name, slug: slugify(name),
      quellen: quellen.split(/,\s*/), aufgabe,
      eingabe: ex[0], ergebnis: ex[1], sonderfall: ex[2],
      verantwortlich: bereichByName[bereich].verantwortlich,
      branchen, medien: { video: null, status: "briefing-ausstehend" },
      verwandt: []
    };
  });
  const byId = Object.fromEntries(AGENTEN.map(a => [a.id, a]));

  // Verwandte: zuerst gemeinsame Büroarten, dann Nachbarn im Bereich
  AGENTEN.forEach(a => {
    const score = {};
    BUEROARTEN.forEach(b => { if (b.ids.includes(a.id)) b.ids.forEach(x => { if (x !== a.id) score[x] = (score[x] || 0) + 2; }); });
    AGENTEN.forEach(o => { if (o.bereich === a.bereich && o.id !== a.id) score[o.id] = (score[o.id] || 0) + 1 / (1 + Math.abs(+o.id - +a.id)); });
    a.verwandt = Object.entries(score).sort((x, y) => y[1] - x[1]).slice(0, 3).map(e => e[0]);
  });
  // Vorgabe aus dem Auftrag: 04 mit 01 kombinieren
  byId["04"].verwandt = ["01", ...byId["04"].verwandt.filter(x => x !== "01")].slice(0, 3);

  AGENTEN.forEach(a => {
    let hay = norm([a.id, +a.id, a.name, a.bereich, a.quellen.join(" "), a.aufgabe, a.eingabe, a.branchen.join(" ")].join(" "));
    a.suche = hay;
  });

  function suche(q) {
    const t = norm(q).split(" ").filter(Boolean);
    if (!t.length) return AGENTEN.slice();
    if (t.length === 1 && /^\d{1,3}$/.test(t[0])) {
      const hit = byId[t[0].padStart(2, "0")] || byId[t[0]];
      return hit ? [hit] : [];
    }
    const res = [];
    AGENTEN.forEach(a => {
      const nm = norm(a.name), core = norm(a.aufgabe + " " + a.quellen.join(" "));
      let score = 0;
      const ok = t.every(w => {
        const alts = [w, ...((SYN[w] || "").split(" ").filter(Boolean))];
        let best = 0;
        alts.forEach(x => { if (nm.includes(x)) best = Math.max(best, 3); else if (core.includes(x)) best = Math.max(best, 2); else if (a.suche.includes(x)) best = Math.max(best, 1); });
        score += best; return best > 0;
      });
      if (ok) res.push([score, a]);
    });
    return res.sort((x, y) => y[0] - x[0] || +x[1].id - +y[1].id).map(r => r[1]);
  }

  window.HQ = { AGENTEN, BUEROARTEN, BEREICHE, byId, bySlug: Object.fromEntries(AGENTEN.map(a => [a.slug, a])), suche, norm };
})();
