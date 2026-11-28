#!/usr/bin/env python3
"""One-off (27 Nov): guide. Homepage wording for Santa's mailbox, and a new Know before you snow layout:
three headline facts, then a plain list of rows beside a directions card."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'guide/index.html'
s = open(f).read()

LINE = "Write him a letter with your wish list and send it in Santa's mailbox."
for a in ["Write a letter to Santa and drop it in Santa's mailbox. Spelling doesn't count.",
          "There's a table for writing letters to Santa and a mailbox to post them in. Spelling doesn't count."]:
    assert a in s, a
    s = s.replace(a, LINE)

i = s.index('  <!-- KNOW BEFORE YOU SNOW -->')
j = s.index('  <!-- PHOTOS & FRAMES -->')
rows = [
    ('Open nights', 'Nov 28 &amp; 29, Dec 3–6, then every night Dec 10–27, Christmas night included. Closed Nov 30 – Dec 2 and Dec 7–9.'),
    ('Hours', 'Through Dec 10: entry 5:30–8:00 PM, open until 10 PM.<br>From Dec 11: entry 5:30–8:30 PM, open until 10:30 PM.<br>VIP: arrive any time during entry hours.'),
    ('The order', 'Drive in through the Drive-through, park, then walk. The Drive-through comes with your ticket.'),
    ('Tickets', 'They are in your confirmation email. Have them open on your phone at the gate.'),
    ('Ages', 'Kids 3 &amp; under are free. Child tickets are for ages 4–11. Adult tickets are for ages 12 and up.'),
    ('What to wear', "Closed shoes and a jacket. It's a farm, after dark."),
    ('What to bring', "A charged phone, and a card or cash for s'mores and hot chocolate."),
    ('Costs extra', "Food, the bar, s'mores, hot chocolate, snacks, parking and the petting zoo (free with VIP)."),
    ('Changing your night', 'Move to another night up to 24 hours before your visit, for $5 per ticket, with the "Change my date" link in your confirmation email.'),
    ('Weather', 'If we close a night for weather, move to another night for free or roll your tickets over to Frostival 2027.'),
    ('Questions', 'Email <a href="mailto:info@frostivaltexas.com">info@frostivaltexas.com</a> or use the <a href="../contact/">contact form</a>.'),
]
dl = ''.join(f'<div class="kb-row"><dt>{k}</dt><dd>{v}</dd></div>' for k, v in rows)
new = f'''  <!-- KNOW BEFORE YOU SNOW -->
  <section class="pad gsec" id="know" style="background:var(--cream-2);color:var(--night)">
    <div class="wrap">
      <div class="sec-top reveal"><div><span class="eyebrow" style="color:var(--red)">Visit info</span><h2 style="margin-top:12px">Know before you <span class="hl" style="color:var(--red)">snow.</span></h2></div></div>
      <div class="kb-key reveal">
        <div><span>When</span><b>Nov 28 – Dec 27</b></div>
        <div><span>Doors</span><b>5:30 PM</b></div>
        <div><span>Parking</span><b>$10 per vehicle</b></div>
      </div>
      <div class="kb2">
        <dl class="kb-rows reveal">{dl}</dl>
        <aside class="kb-where reveal">
          <div class="im"><img class="fill" src="../assets/img/26/3277-s.webp" alt="" loading="lazy"></div>
          <div class="tx"><span class="k">Where</span><b>Howell Family Farms</b><p>4016 W Division St<br>Arlington, TX 76012</p><p class="sm">Between Dallas and Fort Worth. Parking is on the farm, cash or card.</p>
            <div class="ctas"><a class="btn" href="https://www.google.com/maps/search/?api=1&query=4016+W+Division+St+Arlington+TX+76012" target="_blank" rel="noopener">Get directions</a><a class="btn line" href="https://maps.apple.com/?q=4016+W+Division+St,+Arlington,+TX+76012" target="_blank" rel="noopener">Apple Maps</a></div></div>
        </aside>
      </div>
    </div>
  </section>

'''
s = s[:i] + new + s[j:]
s = s.replace('assets/css/v26.css?v=5', 'assets/css/v26.css?v=6')
open(f, 'w').write(s)
open('assets/css/v26.css', 'a').write('''
/* Know before you snow, second layout: three key facts, a plain list, a directions card */
.kb-key{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:clamp(26px,3.5vw,44px)}
.kb-key div{background:var(--night);color:var(--cream);border-radius:20px;padding:22px 24px}
.kb-key span{display:block;font-weight:700;font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.kb-key b{display:block;font:800 clamp(1.6rem,3vw,2.4rem)/1.05 var(--display);font-variation-settings:var(--d75);margin-top:8px}
.kb2{display:grid;grid-template-columns:1.35fr .65fr;gap:clamp(26px,4vw,56px);align-items:start}
.kb-rows{margin:0}
.kb-row{display:grid;grid-template-columns:190px 1fr;gap:20px;padding:16px 0;border-top:1.5px solid rgba(11,22,38,.14)}
.kb-row:last-child{border-bottom:1.5px solid rgba(11,22,38,.14)}
.kb-row dt{font:800 1.2rem/1.2 var(--display);font-variation-settings:var(--d75)}
.kb-row dd{margin:0;color:#3E4A5A;line-height:1.55}
.kb-row a,.kb-where a:not(.btn){color:var(--red);font-weight:700}
.kb-where{background:#fff;border-radius:24px;overflow:hidden;position:sticky;top:calc(var(--bar-h,0px) + 150px)}
.kb-where .im{position:relative;aspect-ratio:16/10}
.kb-where .tx{padding:22px 22px 24px}
.kb-where .k{font-weight:700;font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--red)}
.kb-where b{display:block;font:800 1.8rem/1.05 var(--display);font-variation-settings:var(--d75);margin:8px 0 8px}
.kb-where p{margin:0 0 8px}
.kb-where .sm{color:#4D5A6B;font-size:.95rem}
.kb-where .ctas{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
@media (max-width:900px){.kb2{grid-template-columns:1fr}.kb-where{position:static;order:-1}.kb-row{grid-template-columns:1fr;gap:4px}}
@media (max-width:560px){.kb-key{grid-template-columns:1fr}}
''')
print('ok')
