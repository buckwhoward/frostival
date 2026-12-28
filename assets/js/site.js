// Frostival 2026 — site behaviour
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Season calendar (single source of truth for open nights + hours) ----
  const SEASON = { year: 2026, open: [['11-28', '11-29'], ['12-03', '12-06'], ['12-10', '12-27']] };
  // Event hours by date range (MM-DD, inclusive). Entry slots run first–last; the farm stays open until close.
  const HOURS = [
    { from: '11-28', to: '12-10', open: '5:30 PM', firstSlot: '5:30 PM', lastSlot: '8:00 PM', close: '10:00 PM' },
    { from: '12-11', to: '12-27', open: '5:30 PM', firstSlot: '5:30 PM', lastSlot: '8:30 PM', close: '10:30 PM' }
  ];
  const HOURS_BY_DATE = {}; // one-night overrides, e.g. '12-24': { close: '9:00 PM' }
  const SANTA_LAST = '12-24'; // Santa's last night
  const WEATHER = ['12-03']; // nights closed because of the weather (still counted as season nights)
  const d = (md) => new Date(`${SEASON.year}-${md}T12:00:00`);
  const ranges = SEASON.open.map(([a, b]) => [d(a), d(b)]);
  const first = ranges[0][0], last = ranges.at(-1)[1];
  const isOpen = (dt) => ranges.some(([a, b]) => dt >= a && dt <= b);
  const md = (dt) => String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  const long = (dt) => dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // One continuous season calendar (Sunday-first, like a US wall calendar and the ticketing calendar): Sunday of opening week through the end of December
  function renderSeason(el) {
    if (!el) return;
    const start = new Date(first); start.setDate(start.getDate() - start.getDay());
    const end = new Date(SEASON.year, 11, 31, 12);
    let openCount = 0, cells = '';
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(x => cells += `<div class="dow" aria-hidden="true">${x}</div>`);
    for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
      const n = dt.getDate();
      const inSeason = dt >= first && dt <= last;
      const open = isOpen(dt);
      if (open) openCount++;
      const monthStart = +dt === +start || n === 1;
      const mo = monthStart ? `<span class="mo">${dt.toLocaleString('en-US', { month: 'short' })}</span>` : '';
      const wx = WEATHER.includes(md(dt));
      const cls = wx ? 'closed wx-night' : open ? `open${+dt === +first ? ' first' : ''}${md(dt) === SANTA_LAST ? ' santa-last' : ''}` : inSeason ? 'closed' : 'off';
      if (inSeason) cells += `<button type="button" class="d ${cls}${monthStart ? ' has-mo' : ''}" data-md="${md(dt)}" aria-label="${long(dt)}, ${wx ? 'closed because of the weather' : open ? 'open' : 'closed'}${md(dt) === SANTA_LAST ? ', Santa\u2019s last night' : ''}" aria-pressed="false">${mo}<span class="n">${n}</span></button>`;
      else cells += `<div class="d off${monthStart ? ' has-mo' : ''}" aria-hidden="true">${mo}<span class="n">${n}</span></div>`;
    }
    const fmt = x => x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    el.innerHTML = `<h3>${fmt(first)} \u2013 ${fmt(last)} <small>${openCount} nights open</small></h3><div class="cal" role="group" aria-label="${SEASON.year} season calendar">${cells}</div>`;
  }
  renderSeason(document.getElementById('cal-season'));

  // ---- Night details: click a day to see hours ----
  const card = document.getElementById('nightCard');
  function nextOpen(dt) { const x = new Date(dt); for (let i = 0; i < 40; i++) { x.setDate(x.getDate() + 1); if (isOpen(x) && !WEATHER.includes(md(x))) return new Date(x); } return null; }
  function showNight(mdKey, focus) {
    if (!card) return;
    const dt = d(mdKey), open = isOpen(dt);
    document.querySelectorAll('.cal .d[data-md]').forEach(b => { const on = b.dataset.md === mdKey; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    const h = Object.assign({}, HOURS.find(r => mdKey >= r.from && mdKey <= r.to) || HOURS[0], HOURS_BY_DATE[mdKey] || {});
    const t = x => x.replace(':00 PM', ' PM'), rng = (a, b) => t(a).replace(' PM', '') + ' – ' + t(b);
    const tag = mdKey === SANTA_LAST ? '<span class="nc-tag santa">Last night with Santa</span>' : +dt === +first ? '<span class="nc-tag gold">Opening night</span>' : +dt === +last ? '<span class="nc-tag">Final night</span>' : open ? '<span class="nc-tag">Open</span>' : '<span class="nc-tag shut">Closed</span>';
    if (WEATHER.includes(mdKey)) {
      const nx = nextOpen(dt);
      card.innerHTML = `<span class="nc-eyebrow">Your night</span><h3>${long(dt)}</h3><span class="nc-tag">Closed for weather</span>
        <p class="nc-note">Frostival is closed this night because of the weather. Have tickets for it? Your tickets are safe. Check your email for your options to move them to another night.</p>
        ${nx ? `<button type="button" class="btn nc-btn ghost" data-go="${md(nx)}">See ${nx.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</button>` : ''}`;
      const g = card.querySelector('[data-go]'); g && g.addEventListener('click', () => showNight(g.dataset.go, true));
    } else if (open) {
      card.innerHTML = `<span class="nc-eyebrow">Your night</span><h3>${long(dt)}</h3>${tag}
        <dl class="nc-hours"><div><dt>Open</dt><dd>${rng(h.open, h.close)}</dd></div><div><dt>Entry times</dt><dd>${rng(h.firstSlot, h.lastSlot)}</dd></div><div><dt>VIP arrival</dt><dd>Any time ${rng(h.firstSlot, h.lastSlot)}</dd></div></dl>
        ${mdKey > '12-24' ? '<p class="nc-santa">Santa’s last night was Dec 24, but everything else is on.</p>' : ''}
        <p class="nc-note">Pick an entry time when you book, then stay until close. Prices go up as nights fill, so earlier is better.</p>
        <a class="btn nc-btn" href="#join" data-src="night-card">Join the list</a>`;
    } else {
      const nx = nextOpen(dt);
      card.innerHTML = `<span class="nc-eyebrow">Your night</span><h3>${long(dt)}</h3>${tag}
        <p class="nc-note">We take a breather this night.${nx ? ` The lights are back on <b>${long(nx)}</b>.` : ''}</p>
        ${nx ? `<button type="button" class="btn nc-btn ghost" data-go="${md(nx)}">See ${nx.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</button>` : ''}`;
      const g = card.querySelector('[data-go]'); g && g.addEventListener('click', () => showNight(g.dataset.go, true));
    }
    if (focus) document.querySelector(`.cal .d[data-md="${mdKey}"]`)?.focus();
  }
  document.querySelectorAll('.cal').forEach(c => c.addEventListener('click', e => {
    const b = e.target.closest('.d[data-md]'); if (!b) return;
    showNight(b.dataset.md);
    // on narrow screens the details card sits below the calendar: bring it into view
    const r = card.getBoundingClientRect();
    if (r.top > innerHeight - 120 || r.bottom < 80) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));
  showNight(md(first));

  // ---- Nav ----
  const nav = document.getElementById('nav');
  const mcta = document.getElementById('mcta');
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    mcta && mcta.classList.toggle('show', y > innerHeight * 0.8);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  btn?.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); btn.setAttribute('aria-expanded', false); document.body.style.overflow = '';
  }));

  // ---- Hero video: respect reduced motion ----
  const vid = document.getElementById('heroVideo');
  if (vid && reduce) { vid.removeAttribute('autoplay'); vid.pause(); vid.style.display = 'none'; }

  // ---- Reveal on scroll ----
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ---- Gallery arrows ----
  const gal = document.getElementById('gal');
  document.querySelectorAll('.gal-ctl button').forEach(b => b.addEventListener('click', () => {
    gal.scrollBy({ left: +b.dataset.dir * gal.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ---- Snow ----
  const c = document.getElementById('snow');
  if (c && !reduce) {
    const ctx = c.getContext('2d');
    let w, h, flakes = [], dpr = Math.min(devicePixelRatio || 1, 2), running = true;
    const size = () => {
      w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(140, w / 9));
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .6, s: Math.random() * .6 + .25, o: Math.random() * Math.PI * 2 }));
    };
    size(); addEventListener('resize', size);
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) requestAnimationFrame(tick); }).observe(c);
    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of flakes) {
        f.y += f.s; f.o += .01; f.x += Math.sin(f.o) * .35;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
  }
})();

// ---- Join the list (Klaviyo client subscriptions API) ----
(() => {
  // Fill these in from the Frostival Klaviyo account: Settings > API keys (public key / site ID) and the new list's ID.
  const KLAVIYO = { companyId: 'WzC9FA', listId: 'YfdyXr', smsTermsUrl: 'sms-terms/' }; // set smsTermsUrl once Mobile Terms of Service exist // Frostival account · "Frostival 2026 - Website List"
  const dlg = document.getElementById('join');
  if (!dlg) return;
  const form = document.getElementById('joinForm'), err = document.getElementById('joinErr'), btn = document.getElementById('joinBtn');
  const s1 = document.getElementById('joinStep1'), s2 = document.getElementById('joinStep2');
  let source = 'website';
  const open = (src) => {
    source = src || 'website'; s1.hidden = false; s2.hidden = true; err.hidden = true;
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
    setTimeout(() => form.querySelector('#jf-email').focus(), 50);
  };
  const close = () => dlg.close ? dlg.close() : dlg.removeAttribute('open');
  document.addEventListener('click', e => { const a = e.target.closest('[data-join], a[href="#join"]'); if (!a) return; e.preventDefault(); open(a.dataset.src || 'button'); });
  dlg.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  if (location.hash === '#join') open('link');
  if (KLAVIYO.smsTermsUrl) { document.getElementById('jfTerms').href = KLAVIYO.smsTermsUrl; document.getElementById('jfTermsWrap').hidden = false; }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim(), first = form.first_name.value.trim(), phoneRaw = form.phone.value.trim();
    // US numbers to E.164 (+1XXXXXXXXXX), which Klaviyo requires
    const digits = phoneRaw.replace(/\D/g, '');
    const phone = digits.length === 10 ? '+1' + digits : (digits.length === 11 && digits[0] === '1') ? '+' + digits : null;
    const badPhone = phoneRaw !== '' && !phone;
    form.phone.setAttribute('aria-invalid', badPhone);
    const bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    form.email.setAttribute('aria-invalid', bad);
    if (bad) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; return; }
    if (badPhone) { err.textContent = 'Please enter a 10-digit US mobile number, or leave it blank.'; err.hidden = false; return; }
    const sms = form.sms_consent.checked;
    if (sms && !phone) { form.phone.setAttribute('aria-invalid', true); err.textContent = 'Add your mobile number to get texts, or uncheck the text box.'; err.hidden = false; return; }
    if (!KLAVIYO.companyId || !KLAVIYO.listId) { err.textContent = "Sign-ups aren't connected yet. Please check back soon."; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Joining…'; err.hidden = true;
    const attrs = { email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } }, properties: { frostival_signup_source: source } };
    if (first) attrs.first_name = first;
    if (phone) attrs.phone_number = phone;
    if (sms) attrs.subscriptions.sms = { marketing: { consent: 'SUBSCRIBED' } }; // only when the unchecked-by-default box is ticked
    try {
      const r = await fetch(`https://a.klaviyo.com/client/subscriptions/?company_id=${KLAVIYO.companyId}`, {
        method: 'POST', headers: { 'content-type': 'application/vnd.api+json', revision: '2025-07-15' },
        body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: 'Frostival website', profile: { data: { type: 'profile', attributes: attrs } } }, relationships: { list: { data: { type: 'list', id: KLAVIYO.listId } } } } })
      });
      if (!r.ok) throw new Error(r.status);
      s1.hidden = true; s2.hidden = false;
      (window.dataLayer = window.dataLayer || []).push({ event: 'sign_up', method: 'join_list', signup_source: source, sms_opt_in: sms });
      form.reset();
    } catch (_) {
      err.textContent = "Something went wrong on our end. Please try again in a minute."; err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'Join the list'; }
  });
})();

// ---- Snowball & Flurry trailer: load YouTube only after a click ----
(() => {
  const btn = document.querySelector('.show-play');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const id = btn.dataset.yt;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    f.title = 'Snowball & Flurry trailer';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    btn.replaceWith(f);
  });
})();

// ---- On-sale countdown ----
(() => {
  // Tickets go on sale Thursday, Nov 5, 2026 at 6:00 PM Central (CST, UTC−6)
  const ONSALE = new Date('2026-11-05T18:00:00-06:00');
  const TICKET_URL = ''; // season over: no ticket links
  const LABEL = 'Tickets on sale<br>Thu, Nov 5 \u00b7 6\u00a0PM';
  const els = [...document.querySelectorAll('[data-countdown]')];
  if (!els.length) return;
  const pad = n => String(n).padStart(2, '0');
  const unit = (v, l) => `<div class="cd-unit"><b>${v}</b><span>${l}</span></div>`;
  let timer;
  function render() {
    const ms = ONSALE - Date.now();
    if (ms <= 0) {
      els.forEach(el => {
        el.classList.add('live');
        el.innerHTML = `<span class="cd-label">Tickets are on sale now</span><a class="btn gold cd-btn" href="${TICKET_URL || '#join'}"${TICKET_URL ? '' : ' data-join-cd'}>Get tickets</a>`;
        const b = el.querySelector('[data-join-cd]'); b && b.addEventListener('click', e => { e.preventDefault(); document.querySelector('.nav-cta[data-join]')?.click(); });
      });
      clearInterval(timer); return;
    }
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    const html = `<span class="cd-label">${LABEL}</span><div class="cd-units" role="timer" aria-label="${d} days, ${h} hours, ${m} minutes until tickets go on sale">${unit(d, d === 1 ? 'day' : 'days')}${unit(pad(h), 'hrs')}${unit(pad(m), 'min')}${unit(pad(sec), 'sec')}</div>`;
    els.forEach(el => { el.innerHTML = html; });
  }
  render(); timer = setInterval(render, 1000);
})();
