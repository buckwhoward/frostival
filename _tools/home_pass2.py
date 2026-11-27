#!/usr/bin/env python3
"""One-off (27 Nov): Buck's homepage notes. Drop side blurbs and headline line breaks, remove the
'explained to' and 'Lights. Slides. Santa.' sections, move dates and tickets up, restore the red closing band."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)

f = 'index.html'
s = open(f).read()


def block(start, end):
    i = s.index(start)
    j = s.index(end, i)
    return i, j


def cut(start, end):
    global s
    i, j = block(start, end)
    part = s[i:j]
    s = s[:i] + s[j:]
    return part


# remove sections
cut('  <!-- EXPLAINED TO... -->', '  <!-- THREE STARS -->')
cut('  <!-- THREE STARS -->', '  <!-- DRIVE-THROUGH -->')
# move dates + tickets up, right after the grid
dates_tix = cut('  <!-- DATES -->', '  <!-- KNOW BEFORE YOU SNOW -->')
i = s.index('  <!-- DRIVE-THROUGH -->')
s = s[:i] + dates_tix + s[i:]

# side blurb and line breaks
a = '''        <p class="lede">Lights, slides and Santa on a real Texas family farm. Here's what's down the trail.</p>\n'''
assert a in s
s = s.replace(a, '')
for a, b in [('Lights on.<br>Everybody <span class="hl">in.</span>', 'Lights on. Everybody <span class="hl">in.</span>'),
             ('Know before<br>you <span class="hl">snow.</span>', 'Know before you <span class="hl">snow.</span>')]:
    assert a in s, a
    s = s.replace(a, b)

# closing band: the red one from the live site
i = s.index('  <!-- CLOSER -->')
j = s.index('</main>', i)
closer = '''  <!-- CLOSER -->
  <section class="wrap" style="padding-block:clamp(50px,7vw,90px)">
    <div class="cta-band reveal">
      <img src="assets/img/v-greentunnel-sm.webp?v=2" alt="" loading="lazy">
      <span class="eyebrow" style="color:var(--gold)">Nov 28 – Dec 27 · Arlington, TX</span>
      <h2 style="margin-top:14px">Your holiday tradition starts here.</h2>
      <div class="ctas">
        <a class="btn gold" href="https://tix.frostivaltexas.com/">Get tickets</a>
        <a class="btn ghost" href="#dates">See the dates</a>
      </div>
    </div>
  </section>
'''
s = s[:i] + closer + s[j:]
open(f, 'w').write(s)

# guide: same two rules
f = 'guide/index.html'
g = open(f).read()
for a in ['<p class="lede">No map needed. But if you like a plan, here\'s how a good night goes, start to finish.</p>',
          '<p class="lede" style="color:#4D5A6B">The practical stuff, said plainly.</p>',
          '<p class="lede">Real nights, real guests. Bring a charged phone.</p>']:
    assert a in g, a
    g = g.replace(a, '')
open(f, 'w').write(g)

for p in ['index.html', 'guide/index.html', 'drive-through/index.html']:
    t = open(p).read()
    print(p, 'h2 line breaks left:', len(re.findall(r'<h2[^>]*>[^<]*(?:<(?!/h2)[^>]*>[^<]*)*?<br>', t)))
print([m for m in re.findall(r'<!-- ([A-Z][A-Z ,.\'-]+) -->', open('index.html').read())])
