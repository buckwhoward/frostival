#!/usr/bin/env python3
"""One-off (27 Nov): Drive-through page. New headline, and make it unmistakable that a Drive-through only
ticket is separate from a walk-through ticket."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'drive-through/index.html'
L = open(f).read().split('\n')
T = 'https://tix.frostivaltexas.com/'
D = 'https://tix.frostivaltexas.com/events/frostival-2026?book=drive-through'


def line(n):
    return L[n - 1]


def sub(n, a, b):
    assert a in L[n - 1], (n, a, L[n - 1][:120])
    L[n - 1] = L[n - 1].replace(a, b)


def setl(n, expect, new):
    assert expect in L[n - 1], (n, expect, L[n - 1][:120])
    L[n - 1] = new


# hero
L[174 - 1] = re.sub(r'</svg>[^<]*</span>', '</svg>Drive-through only</span>', line(174))
setl(175, '<h1>', '      <h1>The Frostival Drive-through <em>experience</em></h1>')
setl(176, 'class="lede"', '      <p class="lede">A route of light displays you see from your car, at Howell Family Farms. This page is for Drive-through only tickets: one ticket per car, and it does not include the walk-through.</p>')
sub(178, f'href="{T}" data-cta="hero">Get tickets', f'href="{D}" data-cta="hero">Get Drive-through only tickets')
sub(180, 'Just want the drive?', 'Which ticket do I need?')
# two tickets
setl(193, 'eyebrow', '        <span class="eyebrow">Two separate tickets</span>')
setl(194, '<h2>', '        <h2>Know which ticket you\'re buying.</h2>')
setl(195, 'class="lede"', '        <p class="lede">Drive-through only tickets and Frostival walk-through tickets are sold separately. Here is what each one gets you.</p>')
setl(205, 'class="how"', '            <p class="how">The whole night at Frostival. The Drive-through is already included.</p>')
sub(212, 'data-cta="compare_walk">Get tickets', 'data-cta="compare_walk">Get walk-through tickets')
setl(222, 'class="how"', '            <p class="how">Just the drive, from your car. No walk-through.</p>')
sub(229, 'data-cta="compare">Drive-through only tickets', 'data-cta="compare">Get Drive-through only tickets')
setl(236, '<p>A <b>', '          <p>A <b>Drive-through only</b> ticket does <b>not</b> get you into the Frostival walk-through: no trail of lights, no slide, no show and no Santa.</p>')
setl(237, 'Already have', '          <p>Want the whole night? Buy <a href="' + T + '" data-cta="not_included_walk">walk-through tickets</a> instead. They already include the Drive-through, so you don\'t need both.</p>')
# closing band + sticky
setl(338, '<h2>', '      <h2>Bring the car. We\'ll bring the lights.</h2>')
sub(340, f'href="{T}" data-cta="closing_band">Get tickets', f'href="{D}" data-cta="closing_band">Get Drive-through only tickets')
sub(364, f'href="{T}" data-cta="mobile_sticky">Get tickets', f'href="{D}" data-cta="mobile_sticky">Drive-through only tickets')
s = '\n'.join(L)

# the Drive-through only card: say plainly what is not included
a = "Doesn't include the walk-through</li>"
assert a in s
s = s.replace(a, 'Does not include the trail of lights, the slide, the show or Santa</li>')

# FAQ: lead with the separation
faq_new = '        <details open><summary>Does a Drive-through only ticket get me into Frostival?</summary><div class="a">No. A Drive-through only ticket covers the Drive-through light route for one car. It does not include the walk-through: the trail of lights, the 200-foot slide, the Snowball &amp; Flurry show or Santa. Those need walk-through tickets.</div></details>\n'
k = s.index('        <details open><summary>Is the Drive-through included with walk-through tickets?')
s = s[:k] + faq_new + s[k:].replace('<details open><summary>Is the Drive-through included', '<details><summary>Is the Drive-through included', 1)

# meta
s = s.replace('<title>The Frostival Drive-through | Included With Every Walk-through Ticket</title>', '<title>The Frostival Drive-through Experience | Drive-through Only Tickets | Arlington, TX</title>')
s = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="The Frostival Drive-through experience">', s, count=1)
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="The Frostival Drive-through experience: a route of light displays you see from your car in Arlington, TX. Drive-through only tickets are sold per car and do not include the walk-through. Walk-through tickets already include the Drive-through.">', s, count=1)
open(f, 'w').write(s)

# guide: same name for the Drive-through block
g = open('guide/index.html').read()
a = '<span class="lab">The Frostival Drive-through</span><h3>The lights start at the gate.</h3>'
assert a in g
g = g.replace(a, '<span class="lab">New for 2026</span><h3>The Frostival Drive-through experience</h3>')
open('guide/index.html', 'w').write(g)
print('ok')
