/* Animierte Agenten-Piktogramme: zehn Motive (eins je Bereich) mit je drei Varianten.
   Jeder Agent bekommt über seine Nummer Variante und Taktversatz, so laufen keine zwei Loops gleich. */
(function () {
  const M = {
    empfang: v => `<path class="s" d="M12 16h32a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H28l-9 7v-7h-7a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z"/>
      <circle class="f a1" cx="20" cy="29" r="2.4"/><circle class="f a1" style="animation-delay:.25s" cx="28" cy="29" r="2.4"/><circle class="f a1" style="animation-delay:.5s" cx="36" cy="29" r="2.4"/>
      ${v === 1 ? '<path class="c a1" d="M54 18a10 10 0 0 1 0 14"/><path class="c a1" style="animation-delay:.4s" d="M58 14a16 16 0 0 1 0 22"/>' : v === 2 ? '<path class="c a3" d="M44 50l4 4 8-9"/>' : '<circle class="c a8" cx="52" cy="14" r="5"/>'}`,
    postfach: v => `<rect class="s" x="8" y="24" width="48" height="30" rx="4"/><path class="s" d="M8 28l24 14 24-14"/>
      <g class="a2"><rect class="c" x="18" y="${v === 2 ? 8 : 12}" width="28" height="18" rx="2" fill="var(--paper,#fff)"/><path class="c" d="M23 18h18M23 22h12"/></g>
      ${v === 1 ? '<circle class="f a1" cx="54" cy="22" r="4"/>' : ''}`,
    vertrieb: v => `<path class="s" d="M16 8h24l10 10v38H16z"/><path class="s" d="M40 8v10h10"/>
      <path class="c a3" d="M22 28h22"/><path class="c a3" style="animation-delay:.3s" d="M22 35h18"/><path class="c a3" style="animation-delay:.6s" d="M22 42h${v === 2 ? 22 : 12}"/>
      ${v === 1 ? '<circle class="f a8" cx="52" cy="50" r="6"/><path d="M49 50l2 2 4-4" stroke="#fff" stroke-width="1.8" fill="none"/>' : '<path class="c a1" d="M36 50l4 4 9-10"/>'}`,
    dokumente: v => `<rect class="s" x="${v === 1 ? 18 : 14}" y="12" width="30" height="40" rx="3"/><path class="s" d="M22 8h28a3 3 0 0 1 3 3v37"/>
      <path class="s" d="M20 22h18M20 28h18M20 34h12"/><g class="a7"><path class="c" d="M10 32h44"/></g>
      ${v === 2 ? '<circle class="f a1" cx="50" cy="52" r="4"/>' : ''}`,
    finanzen: v => `<path class="s" d="M16 8h32v46l-5-3-5 3-6-3-5 3-6-3-5 3z"/><path class="s" d="M22 18h20M22 24h14"/>
      <rect class="f a5" x="22" y="32" width="20" height="4" rx="2"/><rect class="f a5" style="animation-delay:.35s" x="22" y="40" width="${v === 2 ? 14 : 18}" height="4" rx="2"/>
      ${v === 1 ? '<circle class="c a8" cx="52" cy="14" r="6"/>' : '<path class="c a3" d="M44 46l3 3 6-7"/>'}`,
    personal: v => `<circle class="s" cx="${v === 2 ? 22 : 24}" cy="20" r="8"/><path class="s" d="M10 52c0-10 6-16 14-16s14 6 14 16"/>
      <path class="c a3" d="M42 22l3 3 6-6"/><path class="c a3" style="animation-delay:.4s" d="M42 34l3 3 6-6"/><path class="c a3" style="animation-delay:.8s" d="M42 46l3 3 6-6"/>`,
    einkauf: v => `<path class="s" d="M12 24l20-10 20 10v22L32 56 12 46z"/><path class="s" d="M12 24l20 10 20-10M32 34v22"/>
      <g class="a2" style="animation-duration:${2.4 + v * .3}s"><path class="c" d="M2 14h12m-4-4 4 4-4 4"/></g>
      ${v === 1 ? '<circle class="f a1" cx="52" cy="12" r="4"/>' : ''}`,
    projekte: v => `<path class="s" d="M10 10v44h46"/>
      <rect class="f a5" x="16" y="16" width="22" height="6" rx="3"/><rect class="f a5" style="animation-delay:.3s" x="24" y="27" width="26" height="6" rx="3"/>
      <rect class="f a5" style="animation-delay:.6s" x="${v === 2 ? 30 : 20}" y="38" width="20" height="6" rx="3"/>
      <path class="c a1" d="M${v === 1 ? 50 : 40} 12v38" stroke-dasharray="3 3"/>`,
    marketing: v => `<path class="s" d="M10 26v12h8l18 10V16L18 26z"/><path class="s" d="M18 38l4 12h6l-3-11"/>
      <path class="c a1" d="M44 24a10 10 0 0 1 0 16"/><path class="c a1" style="animation-delay:.35s" d="M50 18a18 18 0 0 1 0 28"/>
      ${v === 2 ? '<circle class="f a8" cx="56" cy="12" r="3"/>' : ''}`,
    it: v => `<rect class="s" x="8" y="12" width="48" height="32" rx="3"/><path class="s" d="M24 54h16M32 44v10"/>
      <path class="c" d="M15 22l6 5-6 5"/><rect class="f a6" x="25" y="30" width="10" height="3"/>
      ${v === 1 ? '<g class="a4"><circle class="c" cx="48" cy="34" r="5"/><path class="c" d="M48 26v3M48 39v3M40 34h3M53 34h3"/></g>' : v === 2 ? '<path class="c a3" d="M38 22h12"/>' : ''}`
  };
  window.glyph = function (a, label) {
    const n = +a.id, v = n % 3, d = ((n * 37) % 11) / 10;
    return `<svg viewBox="0 0 64 64" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="--d:${d}s"><g style="animation-delay:${d}s">${M[a.bereichKey](v)}</g></svg>`;
  };
})();
