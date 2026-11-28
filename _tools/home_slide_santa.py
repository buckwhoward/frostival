#!/usr/bin/env python3
"""One-off (27 Nov): add detailed Slide and Santa sections to the homepage, after the Drive-through section."""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
f = 'index.html'
s = open(f).read()
assert 'id="slide"' not in s
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>'
new = f'''  <!-- THE SLIDE -->
  <section class="pad redband" id="slide">
    <div class="wrap">
      <div class="sl26">
        <div class="sl-video reveal"><video class="fill" data-loop muted playsinline preload="none" poster="assets/video/26/slidewide.jpg" data-src="assets/video/26/slidewide.mp4"></video><span class="stk"><b>Again!</b></span></div>
        <div class="reveal">
          <span class="eyebrow">The 200-foot slide</span>
          <h2 style="margin-top:12px">200 feet of <span class="hl">wheeeee.</span></h2>
          <p class="lede" style="margin-top:16px">Grab a tube, pick a lane and race whoever you came with. Then get back in line and go again.</p>
          <ul class="sl-facts">
            <li><b>200 feet</b><span>from the top to the bottom</span></li>
            <li><b>Side-by-side lanes</b><span>so you can race</span></li>
            <li><b>Ride it again</b><span>one ride is never enough</span></li>
            <li><b>Kids and grown-ups</b><span>it comes with every ticket</span></li>
          </ul>
          <div class="ctas"><a class="btn gold" href="https://tix.frostivaltexas.com/">Get tickets</a></div>
        </div>
      </div>
      <div class="sl-faces reveal">
        <div><img class="fill" src="assets/img/26/3475-s.webp" alt="A guest laughing on a tube on the slide" loading="lazy"></div>
        <div><img class="fill" src="assets/img/26/3499-s.webp" alt="A boy grinning on a tube at the bottom of the slide" loading="lazy"></div>
        <div><img class="fill" src="assets/img/26/3483-s.webp" alt="A dad and his daughter on a tube" loading="lazy"></div>
        <div><img class="fill" src="assets/img/26/3486-s.webp" alt="A guest sliding down a lane" loading="lazy"></div>
      </div>
    </div>
  </section>

  <!-- SANTA -->
  <section class="pad cream" id="santa">
    <div class="wrap">
      <div class="santa26">
        <div class="santa-stack reveal">
          <div class="a"><video class="fill" data-loop muted playsinline preload="none" poster="assets/video/26/santagirl.jpg" data-src="assets/video/26/santagirl.mp4"></video></div>
          <div class="b"><img class="fill" src="assets/img/26/v-santa.webp" alt="Santa with a guest in Santa's Cottage" loading="lazy"></div>
        </div>
        <div class="reveal">
          <span class="eyebrow" style="color:var(--red)">Santa's Cottage</span>
          <h2 style="margin-top:12px;font-variation-settings:var(--d75)">Santa's in. Bring the <span class="hl">list.</span></h2>
          <p class="lede" style="margin-top:16px">Santa's in his cottage every open night through Dec 24. Sit in the big chair, hand over the list and smile.</p>
          <ul class="santa-facts">
            <li><i>{CK}</i><div><b>A visit comes with every ticket</b><span>Kids and grown-ups. No extra charge.</span></div></li>
            <li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6l2-3h4l2 3"/></svg></i><div><b>Free professional photos</b><span>Our photographer takes them and we email them to you.</span></div></li>
            <li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></i><div><b>Santa's mailbox</b><span>Write him a letter at the table and post it. Spelling doesn't count.</span></div></li>
            <li><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/></svg></i><div><b>His last night is Dec 24</b><span>After that, he's back at the North Pole.</span></div></li>
          </ul>
          <div class="ctas"><a class="btn" href="#dates">Pick your night</a><a class="more" href="guide/#santa">More about Santa's Cottage {ARROW}</a></div>
        </div>
      </div>
    </div>
  </section>

'''
i = s.index('  <!-- WALL OF FUN -->')
s = s[:i] + new + s[i:]
s = s.replace('assets/css/v26.css?v=2', 'assets/css/v26.css?v=3')
open(f, 'w').write(s)
open('assets/css/v26.css', 'a').write('''
/* Homepage: the slide in detail */
.sl26{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(26px,4vw,60px);align-items:center}
.sl-video{position:relative;aspect-ratio:4/3.4;border-radius:28px;overflow:hidden;background:#7a1512}
.sl-video .stk{top:16px;right:16px}
.sl-facts{list-style:none;margin:24px 0 28px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sl-facts li{background:rgba(255,246,232,.12);border-radius:16px;padding:14px 16px}
.sl-facts b{display:block;font:800 1.35rem/1.1 var(--display);font-variation-settings:var(--d75)}
.sl-facts span{font-size:.92rem;color:#FFE1D8}
.sl-faces{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:clamp(24px,3vw,40px)}
.sl-faces div{position:relative;aspect-ratio:4/3;border-radius:18px;overflow:hidden}
#santa .ctas{align-items:center;gap:18px}
@media (max-width:980px){.sl26{grid-template-columns:1fr}.sl-faces{grid-template-columns:1fr 1fr}}
@media (max-width:480px){.sl-facts{grid-template-columns:1fr}}
''')
print('ok')
