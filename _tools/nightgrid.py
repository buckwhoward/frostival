#!/usr/bin/env python3
"""One-off: replace the homepage night list with the photo grid Buck liked from the live site,
rebuilt with the new photos and the 2026 experiences."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'index.html'
s = open(f).read()
i = s.index('  <!-- THE NIGHT, IN ORDER -->')
j = s.index('  <!-- EXPLAINED TO... -->')


def img(n, alt, sizes):
    return f'<img src="assets/img/26/{n}.webp" srcset="assets/img/26/{n}-s.webp 820w, assets/img/26/{n}.webp 1700w" sizes="{sizes}" alt="{alt}" loading="lazy">'


BIG = '(max-width:1000px) 100vw, 66vw'
MID = '(max-width:600px) 100vw, (max-width:1000px) 50vw, 33vw'
HALF = '(max-width:600px) 100vw, 50vw'
tiles = [
    ('t-a', img('3409', 'A couple under the lights in a tunnel of light', BIG), '', 'The trail of lights',
     "Glowing oaks, a forest of Christmas trees and tunnels of light. Everyone does the tunnel twice."),
    ('t-b', img('3483', 'A dad and his daughter laughing on a tube on the slide', MID), '', 'The 200-foot slide',
     'Grab a tube, pick a lane and bring somebody to race. Grown-ups get a turn too.'),
    ('t-c', '<img src="assets/img/dt-hero-1200.webp" alt="A lane of light displays seen from the car on the Drive-through" loading="lazy">',
     '<span class="tag new">New for 2026</span>', 'The Drive-through',
     'The lights start at the gate. See them from your car on the way in. It comes with every walk-through ticket.'),
    ('t-c', img('3442', 'Bursts of fire in front of the castle during the show', MID), '', 'The Snowball &amp; Flurry show',
     'Two snowmen, one castle, music, sky beams and bursts of fire.'),
    ('t-c', '<img src="assets/img/26/v-santa.webp" alt="Santa in his chair with a guest in Santa\'s Cottage" loading="lazy">', '', "Santa's Cottage",
     'A visit with Santa comes with every ticket, through Dec 24. Professional photos are free, sent to your email.'),
    ('t-c', img('3512', 'Guests looking up as snow falls under the lights', MID), '', 'Snow on the trail',
     'Yes, snow. In Arlington. Catch a flake and keep walking.'),
    ('t-c', img('3558', 'A reindeer at the farm', MID), '', 'Real reindeer',
     "Taller than you think. They won't say whether they can fly."),
    ('t-c', img('3549', 'A guest roasting a marshmallow at a fire pit', MID), '<span class="tag">For purchase</span>', 'The fire pits',
     "Take a marshmallow to golden brown. S'mores and hot chocolate are for purchase."),
    ('t-d', img('3583', 'Kids stepping on the glowing floor', HALF), '', 'The glowing floor',
     'The ground lights up under your feet. Good luck getting the kids to leave.'),
    ('t-d', img('3391', 'A family inside a giant ornament', HALF), '', 'Photo spots everywhere',
     "Giant rocking horses, glowing arches and a wreath taller than your dad. This year's holiday card is handled."),
]
html = ''
for cls, im, tag, h, p in tiles:
    html += f'        <article class="tile {cls} reveal">\n          {im}\n          {tag}<div class="txt"><h3>{h}</h3><p>{p}</p></div>\n        </article>\n'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
new = f'''  <!-- THE NIGHT, IN ORDER -->
  <section class="pad" id="night" style="padding-top:0">
    <div class="wrap">
      <div class="sec-top reveal">
        <div><span class="eyebrow">What's on the farm</span><h2 style="margin-top:12px">Lights on.<br>Everybody <span class="hl">in.</span></h2></div>
        <p class="lede">Lights, slides and Santa on a real Texas family farm. Here's what's down the trail.</p>
      </div>
      <div class="bento">
{html}      </div>
      <div style="margin-top:26px"><a class="more" href="guide/#farm">See everything in the guide {ARROW}</a></div>
    </div>
  </section>

'''
s = s[:i] + new + s[j:]
open(f, 'w').write(s)
open('assets/css/v26.css', 'a').write('\n.tile .tag.new{background:var(--gold);color:var(--night)}\n.tile h3{font-variation-settings:var(--d75)}\n')
print('ok')
