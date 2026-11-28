#!/usr/bin/env python3
"""One-off (27 Nov): turn the homepage 'Make it a date' section into a carousel by who's coming."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'index.html'
s = open(f).read()
i = s.index('  <!-- DATE NIGHT -->')
j = s.index('  <!-- CLOSER -->')

P = 'assets/img/26/'
crews = [
    ('Date night', 'Make it a <span class="hl">date.</span>',
     'Glowing oaks, a fire pit and a slide built for two. Better than dinner again.',
     ['Walk under the glowing oaks', "Share a fire pit and a s'more", 'Race each other down the slide', 'A bar for the grown-ups'],
     [('3409.webp', 'A couple in a tunnel of light'), ('3282-s.webp', 'A couple in the giant wreath'), ('3620-s.webp', 'A couple at the giant Frostival ornament')]),
    ('Family night', 'Bring the whole <span class="hl">crew.</span>',
     'One night covers it: the lights, the slide, the show and a visit with Santa.',
     ['The Family Pass covers 2 adults and 2 kids', 'Kids 3 &amp; under are free', 'Free professional photos with Santa', 'The Drive-through comes with every ticket'],
     [('3443.webp', 'A family in front of the Christmas tractor'), ('3391-s.webp', 'A family inside the giant ornament'), ('3483-s.webp', 'A dad and his daughter on the slide')]),
    ('Little ones', 'Bedtime is <span class="hl">canceled.</span>',
     'Plenty for small people: Santa, a floor that glows when you step on it and real reindeer.',
     ['Kids 3 &amp; under are free', "Santa's Cottage and Santa's mailbox", 'The glowing floor and the singing penguins', 'Lights from the car on the way in'],
     [('3583.webp', 'Kids stepping on the glowing floor'), ('3641-s.webp', 'A boy writing a letter to Santa'), ('3519-s.webp', 'Kids with a giant snowman')]),
    ('Grandparents', 'Three generations, one good <span class="hl">picture.</span>',
     'The lights start from the car, so everyone sees them. Then find a fire pit while the kids go again.',
     ['Lights from the car on the way in', "Santa's Cottage, every open night through Dec 24", 'Fire pits to sit by', 'Parking on the farm, $10 per vehicle'],
     [('3446.webp', 'A family together by the lights'), ('3392-s.webp', 'A family inside the giant ornament'), ('v-santa.webp', "Santa with a guest in Santa's Cottage")]),
    ('Friends', 'Bring your <span class="hl">people.</span>',
     "Somebody has to pick the night. Lights, a 200-foot slide and s'mores by the fire.",
     ['Race down the 200-foot slide', 'Photo spots around every turn', "S'mores and hot chocolate, for purchase", 'A bar for the grown-ups'],
     [('3653.webp', 'Friends at the ice throne photo spot'), ('3539-s.webp', 'Friends with a glowing reindeer'), ('3565-s.webp', 'Friends walking into the Happy Holidays tunnel')]),
]
tabs = ''
panels = ''
for n, (name, head, lede, pts, ims) in enumerate(crews):
    on = n == 0
    tabs += f'<button type="button" role="tab" id="crew-t{n}" aria-controls="crew-p{n}" aria-selected="{"true" if on else "false"}"{"" if on else " tabindex=\"-1\""}>{name}</button>'
    col = ''.join(f'<div><img class="fill" src="{P}{a}" alt="{b}" loading="lazy"></div>' for a, b in ims)
    lis = ''.join(f'<li>{p}</li>' for p in pts)
    panels += f'''
        <div class="crew-p two-col" role="tabpanel" id="crew-p{n}" aria-labelledby="crew-t{n}"{"" if on else " hidden"}>
          <div class="collage">{col}</div>
          <div><span class="eyebrow">{name}</span><h3 class="crew-h">{head}</h3><p class="lede" style="margin-top:14px">{lede}</p>
            <ul class="dlist">{lis}</ul><a class="btn" href="#dates">Pick your night</a></div>
        </div>'''
CH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{}"/></svg>'
new = f'''  <!-- DATE NIGHT -->
  <section class="pad" id="date-night" data-crew>
    <div class="wrap">
      <div class="sec-top reveal">
        <h2>Who are you <span class="hl">bringing?</span></h2>
        <div class="rail-ctl"><button type="button" data-dir="-1" aria-label="Previous group">{CH.format("M15 6l-6 6 6 6")}</button><button type="button" data-dir="1" aria-label="Next group">{CH.format("M9 6l6 6-6 6")}</button></div>
      </div>
      <div class="crew-tabs reveal" role="tablist" aria-label="Who are you bringing?">{tabs}</div>
      <div class="crew-panels reveal">{panels}
      </div>
    </div>
  </section>

'''
s = s[:i] + new + s[j:]
s = s.replace('assets/js/v26.js?v=2', 'assets/js/v26.js?v=3').replace('assets/css/v26.css?v=3', 'assets/css/v26.css?v=4')
open(f, 'w').write(s)

open('assets/css/v26.css', 'a').write('''
/* Who are you bringing: one panel per group */
.crew-tabs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:clamp(22px,3vw,34px)}
.crew-tabs::-webkit-scrollbar{display:none}
.crew-tabs button{flex:none;border:1.5px solid rgba(255,255,255,.35);background:none;color:var(--cream);border-radius:99px;padding:.6em 1.2em;font:700 1rem var(--body);cursor:pointer}
.crew-tabs button[aria-selected="true"]{background:var(--cream);border-color:var(--cream);color:var(--night)}
.crew-h{font-size:clamp(2.4rem,5vw,4.2rem);font-variation-settings:var(--d75);letter-spacing:-.01em;margin-top:12px}
.crew-p[hidden]{display:none}
.crew-p{animation:crewin .35s ease}
@keyframes crewin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.crew-p{animation:none}}
''')

p = 'assets/js/v26.js'
js = open(p).read()
mark = "  // Guide jump menu: highlight the section in view"
add = """  // Who are you bringing: tabs, arrows and swipe
  $$('[data-crew]').forEach(sec => {
    const tabs = $$('[role=tab]', sec), panels = $$('[role=tabpanel]', sec);
    let at = 0;
    const go = (i, focus) => {
      at = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === at); t.tabIndex = k === at ? 0 : -1; });
      panels.forEach((p, k) => { p.hidden = k !== at; });
      tabs[at].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
      if (focus) tabs[at].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => go(i));
      t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(at + 1, true); if (e.key === 'ArrowLeft') go(at - 1, true); });
    });
    $$('.rail-ctl button', sec).forEach(b => b.addEventListener('click', () => go(at + +b.dataset.dir)));
    let x0 = null;
    const box = sec.querySelector('.crew-panels');
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) go(at + (dx < 0 ? 1 : -1)); x0 = null; });
  });

"""
assert mark in js and 'data-crew' not in js
open(p, 'w').write(js.replace(mark, add + mark, 1))
print('ok')
