// Carries ad tracking tags from the page someone lands on to every ticket link,
// so TicketBloom (tix.frostivaltexas.com) can credit the sale to the ad or site that sent them.
// Kept for the browser session: a guest who lands from an ad, browses, then taps Get tickets is still credited.
(() => {
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
    'fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'ttclid'];
  const STORE = 'fro_attr';
  const TIX = /^https:\/\/tix\.frostivaltexas\.com(\/|$)/;
  const OWN = /(^|\.)frostivaltexas\.com$/;

  const read = () => { try { return JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch (e) { return null; } };
  const save = (v) => { try { sessionStorage.setItem(STORE, JSON.stringify(v)); } catch (e) { /* private mode: links still get this visit's tags */ } };

  // What this visit brings: tags on the address win; else an outside referrer (a search engine, a social app).
  const here = new URLSearchParams(location.search);
  let found = {};
  for (const k of KEYS) { const v = here.get(k); if (v) found[k] = v.slice(0, 500); }
  if (!Object.keys(found).length && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && !OWN.test(host)) found = { utm_source: host, utm_medium: 'referral' };
    } catch (e) { /* unreadable referrer */ }
  }
  let attr = Object.keys(found).length ? found : read();
  if (Object.keys(found).length) save(found);
  if (!attr) return;

  const decorate = (a) => {
    if (!a || !a.href || !TIX.test(a.href)) return;
    try {
      const u = new URL(a.href);
      let changed = false;
      for (const [k, v] of Object.entries(attr)) {
        if (!u.searchParams.has(k)) { u.searchParams.set(k, v); changed = true; }
      }
      if (changed) a.href = u.toString();
    } catch (e) { /* leave the link as it is */ }
  };
  const all = () => document.querySelectorAll('a[href^="https://tix.frostivaltexas.com"]').forEach(decorate);

  // Links on the page now, links drawn later (calendar cards), and a last check at the moment of the tap.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  new MutationObserver(all).observe(document.documentElement, { childList: true, subtree: true });
  ['pointerdown', 'click', 'auxclick', 'keydown'].forEach((ev) =>
    document.addEventListener(ev, (e) => decorate(e.target && e.target.closest && e.target.closest('a')), true));
})();
