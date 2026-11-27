#!/usr/bin/env python3
"""One-off: swap the homepage's scrolling night cards for a numbered list with one photo."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'index.html'
s = open(f).read()
i = s.index('  <!-- THE NIGHT, IN ORDER -->')
j = s.index('  <!-- EXPLAINED TO... -->')
steps = [
    ('The lights start at the gate.', "Your night starts in the car. Roll through the Frostival Drive-through on the way in, then park. It comes with your ticket.", 'assets/img/dt-hero-1200.webp', 'A lane of light displays seen from the car on the Drive-through'),
    ('Walk into the glow.', 'Glowing oaks, a forest of Christmas trees and tunnels of light. Everyone does the tunnel twice.', 'assets/img/26/3409.webp', 'A couple in a tunnel of light'),
    ('Watch the castle erupt.', 'Snowball &amp; Flurry take over the castle with music, sky beams and bursts of fire.', 'assets/img/26/3442.webp', 'Bursts of fire in front of the castle'),
    ('Race down the slide.', '200 feet, one tube and somebody to race. Grown-ups get a turn too.', 'assets/img/26/3483.webp', 'A dad and his daughter laughing on a tube on the slide'),
    ('Get snowed on.', 'Yes, snow. In Arlington. Catch a flake and keep walking.', 'assets/img/26/3512.webp', 'Guests looking up as snow falls under the lights'),
    ('Warm up at the fire.', "Pull up to a fire pit and take a marshmallow to golden brown. S'mores and hot chocolate are for purchase.", 'assets/img/26/3549.webp', 'A guest roasting a marshmallow at a fire pit'),
    ('Finish with Santa.', "He's in Santa's Cottage every open night through Dec 24. Your visit and professional photos come with every ticket.", 'assets/img/26/v-santa.webp', "Santa in his chair with a guest in Santa's Cottage"),
]
li = ''
imgs = ''
for n, (t, d, im, alt) in enumerate(steps):
    on = ' on' if n == 0 else ''
    ex = 'true' if n == 0 else 'false'
    li += f'<li><button type="button" class="nl-b{on}" aria-expanded="{ex}" data-i="{n}"><span class="nl-n">{n + 1}</span><span class="nl-t"><b>{t}</b><span class="nl-d">{d}</span></span></button></li>'
    imgs += f'<img class="fill{on}" src="{im}" alt="{alt}" loading="lazy">'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
new = f'''  <!-- THE NIGHT, IN ORDER -->
  <section class="pad" id="night" style="padding-top:0" data-nightlist>
    <div class="wrap">
      <div class="sec-top reveal">
        <div><span class="eyebrow">How the night goes</span><h2 style="margin-top:12px">Your night,<br>in <span class="hl">order.</span></h2></div>
        <p class="lede">Drive in, park, walk. Seven stops, start to finish.</p>
      </div>
      <div class="nl reveal">
        <ol class="nl-list">{li}</ol>
        <div class="nl-photo">{imgs}</div>
      </div>
      <div style="margin-top:26px"><a class="more" href="guide/#night">See the whole night in the guide {ARROW}</a></div>
    </div>
  </section>

'''
s = s[:i] + new + s[j:]
s = s.replace('assets/js/v26.js?v=1', 'assets/js/v26.js?v=2')
open(f, 'w').write(s)

css = '''
/* Your night, in order: one photo at a time, a quiet numbered list */
.nl{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(24px,4vw,56px);align-items:stretch}
.nl-list{list-style:none;margin:0;padding:0;display:grid;align-content:center}
.nl-list li{border-top:1px solid rgba(255,255,255,.12)}
.nl-list li:last-child{border-bottom:1px solid rgba(255,255,255,.12)}
.nl-b{width:100%;display:flex;gap:16px;align-items:flex-start;text-align:left;background:none;border:0;color:var(--cream);padding:16px 4px;cursor:pointer;font:inherit;opacity:.62;transition:opacity .2s}
.nl-b:hover,.nl-b.on{opacity:1}
.nl-n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:800 1rem var(--display);border:1.5px solid rgba(255,255,255,.4)}
.nl-b.on .nl-n{background:var(--red);border-color:var(--red)}
.nl-t b{display:block;font:800 clamp(1.4rem,2.2vw,1.9rem)/1.1 var(--display);font-variation-settings:var(--d75);letter-spacing:-.02em;padding-top:2px}
.nl-d{display:none;margin-top:8px;color:#C9D4E3;font-size:1rem;max-width:42ch}
.nl-b.on .nl-d{display:block}
.nl-photo{position:relative;border-radius:28px;overflow:hidden;min-height:560px;background:var(--night-2)}
.nl-photo img{opacity:0;transition:opacity .45s}
.nl-photo img.on{opacity:1}
@media (max-width:900px){.nl{grid-template-columns:1fr}.nl-photo{order:-1;min-height:0;aspect-ratio:4/3}.nl-b{padding:13px 2px}}
'''
open('assets/css/v26.css', 'a').write(css)

p = 'assets/js/v26.js'
js = open(p).read()
mark = "  // Frostival, explained to..."
add = """  // Your night, in order: tap or hover a step to show its photo
  $$('[data-nightlist]').forEach(sec => {
    const bs = $$('.nl-b', sec), ims = $$('.nl-photo img', sec);
    const go = i => { bs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-expanded', k === i); }); ims.forEach((m, k) => { if (k === i) m.loading = 'eager'; m.classList.toggle('on', k === i); }); };
    bs.forEach((b, i) => { b.addEventListener('click', () => go(i)); b.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && go(i)); b.addEventListener('focus', () => go(i)); });
  });

"""
assert mark in js and 'data-nightlist' not in js
open(p, 'w').write(js.replace(mark, add + mark, 1))
print('ok')
