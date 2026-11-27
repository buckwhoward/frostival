// Frostival 2026 redesign: behaviour for the new sections
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Film: load and play only after a tap, with sound
  $$('.film').forEach(f => {
    const b = f.querySelector('button'), v = f.querySelector('video');
    if (!b || !v) return;
    b.addEventListener('click', () => {
      v.src = matchMedia('(max-width: 800px)').matches ? v.dataset.sm : v.dataset.lg;
      f.classList.add('on'); v.controls = true; v.muted = false; v.play().catch(() => {});
      window.dataLayer && dataLayer.push({ event: 'film_play' });
    });
  });

  // Muted loops: play when on screen, pause when off
  const lio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduce) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: '120px' });
  $$('video[data-loop]').forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; lio.observe(v); });

  // Rails: arrows and progress
  $$('[data-rail]').forEach(wrap => {
    const rail = wrap.querySelector('.night-rail'), bar = wrap.querySelector('.rail-bar i');
    if (!rail) return;
    const step = () => (rail.querySelector('.step')?.offsetWidth || 360) + 16;
    $$('.rail-ctl button', wrap).forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: +b.dataset.dir * step(), behavior: reduce ? 'auto' : 'smooth' })));
    const upd = () => { if (!bar) return; const max = rail.scrollWidth - rail.clientWidth; const p = max > 0 ? rail.scrollLeft / max : 1; bar.style.width = (18 + p * 82) + '%'; };
    rail.addEventListener('scroll', upd, { passive: true }); upd();
  });

  // Your night, in order: tap or hover a step to show its photo
  $$('[data-nightlist]').forEach(sec => {
    const bs = $$('.nl-b', sec), ims = $$('.nl-photo img', sec);
    const go = i => { bs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-expanded', k === i); }); ims.forEach((m, k) => { if (k === i) m.loading = 'eager'; m.classList.toggle('on', k === i); }); };
    bs.forEach((b, i) => { b.addEventListener('click', () => go(i)); b.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && go(i)); b.addEventListener('focus', () => go(i)); });
  });

  // Frostival, explained to...
  $$('[data-explain]').forEach(sec => {
    const tabs = sec.querySelector('.ex-tabs'), who = sec.querySelector('.ex-q .who'), p = sec.querySelector('.ex-q p'), im = sec.querySelector('.ex-im img');
    const items = JSON.parse(sec.querySelector('script[type="application/json"]').textContent);
    items.forEach((it, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = it.who;
      b.addEventListener('click', () => {
        $$('button', tabs).forEach(x => x.classList.toggle('on', x === b));
        who.textContent = 'Explained to ' + it.who.toLowerCase(); p.textContent = it.line;
        im.style.opacity = 0; setTimeout(() => { im.src = it.img; im.alt = it.alt; im.style.opacity = 1; }, reduce ? 0 : 180);
      });
      tabs.append(b); if (!i) { b.classList.add('on'); }
    });
  });

  // Guide jump menu: highlight the section in view
  const jump = document.querySelector('.jump');
  if (jump) {
    const links = $$('a', jump), map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const a = map.get(e.target.id); if (!a) return;
      links.forEach(x => x.classList.toggle('on', x === a));
      a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((a, id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  // Full-screen photo swipe: dots
  $$('.swipe').forEach(s => {
    const dots = s.nextElementSibling?.classList.contains('swipe-dots') ? s.nextElementSibling : null;
    if (!dots) return;
    const n = s.children.length; dots.innerHTML = '<i></i>'.repeat(n);
    const upd = () => { const i = Math.round(s.scrollLeft / s.clientWidth); $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i)); };
    s.addEventListener('scroll', upd, { passive: true }); upd();
  });
})();
