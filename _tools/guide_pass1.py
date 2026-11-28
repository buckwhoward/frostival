#!/usr/bin/env python3
"""One-off (27 Nov): guide page notes 1, 2 and 4. New hero photo and no forced wrap, jump menu flush with the
header, trimmed copy and chips in the farm blocks."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'guide/index.html'
s = open(f).read()


def rep(a, b, count=1):
    global s
    assert s.count(a) >= 1, a[:90]
    s = s.replace(a, b, count)


# 1. hero
m = re.search(r'<img class="fill" src="\.\./assets/img/26/3403\.webp"[^>]*>', s)
assert m
s = s.replace(m.group(0), '<img class="fill" src="../assets/img/26/3452.webp" srcset="../assets/img/26/3452-s.webp 820w, ../assets/img/26/3452.webp 1700w" sizes="100vw" alt="Families walking under oak trees wrapped in thousands of warm white lights" style="object-position:50% 58%">')
rep('Make a night of <span class="hl">it.</span>', 'Make a night <span style="white-space:nowrap">of <span class="hl">it.</span></span>')

# 4. farm blocks
rep('<p>Heater on. Windows down if you\'re brave.</p>', '')
rep('<div class="chips"><span class="chip inc">Comes with every walk-through ticket</span><span class="chip">Sold on its own, per car</span></div>', '')
rep('and into tunnels of light that everyone walks through twice.', 'and into tunnels of light.')
rep('<div class="chips"><span class="chip inc">Glowing oaks</span><span class="chip inc">Forest of Christmas trees</span><span class="chip inc">Tunnels of light</span><span class="chip inc">Candy Cane Lane</span></div>', '')
rep('<div class="chips"><span class="chip inc">Comes with every ticket</span><span class="chip">Grab a tube. Go again.</span></div>', '')
rep('<p>Yes, the castle catches fire while it snows.</p>', '')
rep('<div class="chips"><span class="chip inc">Comes with every ticket</span><span class="chip">Runs through the night</span></div>', '')
n = s.count('<div class="chips"><span class="chip inc">Comes with every ticket</span></div>')
s = s.replace('<div class="chips"><span class="chip inc">Comes with every ticket</span></div>', '')
print('single chips removed:', n, '| chips left:', re.findall(r'<span class="chip[^"]*">([^<]+)</span>', s))
s = s.replace('assets/css/v26.css?v=2', 'assets/css/v26.css?v=5').replace('assets/js/v26.js?v=2', 'assets/js/v26.js?v=4')
open(f, 'w').write(s)

# 2. jump menu sits directly under the header, whatever height the header is
open('assets/css/v26.css', 'a').write('''
.ghero h1{max-width:none}
.jump{top:var(--jump-top,calc(var(--bar-h,0px) + 74px))}
''')
p = 'assets/js/v26.js'
js = open(p).read()
mark = "  // Guide jump menu: highlight the section in view"
add = """  // Guide jump menu: sit flush under the fixed header (its height changes once you scroll)
  (() => {
    const j = document.querySelector('.jump'), nav = document.getElementById('nav');
    if (!j || !nav) return;
    const set = () => j.style.setProperty('--jump-top', Math.floor(nav.getBoundingClientRect().bottom) - 1 + 'px');
    addEventListener('scroll', set, { passive: true }); addEventListener('resize', set); nav.addEventListener('transitionend', set); set();
  })();

"""
assert mark in js and '--jump-top' not in js
open(p, 'w').write(js.replace(mark, add + mark, 1))
