// Frame your own photo, on frostivaltexas.com. Copied from the Santa photos gallery
// (~/Frostival/SantaPhotos/public/gallery.js, 26 Nov 2026): the same frames, drawn on the guest's phone.
// Nothing is uploaded. The Santa-only frames (Santa's Cottage, Family Name, Magazine Cover, We Met Santa) are left out.
const BASE = new URL('./', document.currentScript.src).href
const CAPTION = 'Under the lights at #Frostival @frostivaltexas #FrostivalTexas'
const shots = []
const items = []
const lb = document.getElementById('lb')
const img = document.getElementById('lbImg')
const busy = document.getElementById('lbBusy')
const toastEl = document.getElementById('lbToast')
const year = lb?.dataset.year || '2026'
const FAMILY = lb?.dataset.family || ''               // the last name on their ticket, for the Family Name frame
let at = 0, frame = 'none', ready = null, readyKey = '', drawing = 0

const canShareFiles = (files) => Boolean(navigator.canShare?.({ files }))

/* ---------- brand pieces for the canvas ---------- */
let brand = null
function loadImage(src) {
  return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src })
}
async function brandKit() {
  if (brand) return brand
  const [cream, dark, hat] = await Promise.all([loadImage(BASE + 'wordmark-cream.png'), loadImage(BASE + 'wordmark-dark.png'), loadImage(BASE + 'santa-hat.png')])
  await Promise.all([document.fonts.load('800 80px Bricolage'), document.fonts.load('700 40px "DM Sans"'), document.fonts.load('400 40px "DM Sans"')]).catch(() => {})
  brand = { cream, dark, hat }
  return brand
}

/* ---------- the photo itself ---------- */
const photos = new Map()
async function photo(i, kind) {
  const key = `${i}:${kind}`
  if (!photos.has(key)) {
    if (items[i].blob) return items[i].blob
    const src = kind === 'clean' ? items[i].clean : items[i].full
    photos.set(key, fetch(src).then((r) => { if (!r.ok) throw new Error('photo'); return r.blob() }))
  }
  return photos.get(key)
}

/* ---------- drawing ---------- */
// An <img> applies the photo's rotation tag (a phone photo saved sideways) in every browser; createImageBitmap
// doesn't on all of them. Returns something drawImage takes, with the upright width and height.
async function upright(blob) {
  const url = URL.createObjectURL(blob)
  try {
    const img = await loadImage(url)
    if (img.decode) await img.decode().catch(() => {})
    return Object.assign(img, { width: img.naturalWidth, height: img.naturalHeight })
  } finally { setTimeout(() => URL.revokeObjectURL(url), 30_000) }
}

function spaced(ctx, text, x, y, spacing) {          // letter-spaced, centered on x
  const widths = [...text].map((c) => ctx.measureText(c).width)
  let cx = x - (widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1)) / 2
  ctx.textAlign = 'left'
  ;[...text].forEach((c, k) => { ctx.fillText(c, cx, y); cx += widths[k] + spacing })
}
function fitWordmark(ctx, mark, cx, top, width) {
  const h = width * (mark.naturalHeight / mark.naturalWidth || 0.323)
  ctx.drawImage(mark, cx - width / 2, top, width, h)
  return h
}

/* ---------- the fun frames, at three sizes, built from the brand kit ---------- */
// Kit rules: one sticker per frame, stickers tilted 8–12°, photo cards 2–4° with 20 px corners,
// nothing over the middle of the photo (faces), the logo never tilts. Each frame wears its own logo version.
const SIZES = { post: [1080, 1350], story: [1080, 1920], wide: [1920, 1080] }
const FRAMES = [['none', 'No frame'], ['candy', 'Candy Red'], ['classic', 'Lights. Slides. Santa.'], ['postcard', 'Postcard'],
  ['metsanta', 'Split'], ['nicelist', 'Nice List'], ['stringlights', 'String Lights'], ['candycane', 'Candy Cane'],
  ['plaid', 'Buffalo Plaid'], ['frosted', 'Frosted Window'], ['icy', 'Big Flake'], ['bokeh', 'Bokeh Night'],
  ['bigyear', 'Big Year'], ['airmail', 'North Pole Mail'], ['stamp', 'Postage Stamp']]
const FORMATS = { post: FRAMES, story: FRAMES, wide: FRAMES }     // every frame comes in every size
const art = new Map()
const ART_VERSION = 4                                  // bump after re-running tools/make-frame-art.mjs, so phones fetch the new art
const artwork = (name) => { if (!art.has(name)) art.set(name, loadImage(`${BASE}art/${name}.png?v=${ART_VERSION}`)); return art.get(name) }
const C = { night: '#0B1626', cream: '#FFF6E8', gold: '#FFC94A', red: '#E2332B' }

function fit(pic, maxW, maxH) { const s = Math.min(maxW / pic.width, maxH / pic.height); return [pic.width * s, pic.height * s] }
function cover(ctx, pic, x, y, w, h) {                 // fill the box, cropping evenly (a little more off the bottom)
  const s = Math.max(w / pic.width, h / pic.height), sw = w / s, sh = h / s
  ctx.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) * 0.35, sw, sh, x, y, w, h)
}
// Fill a box with the photo. When the shapes are close, crop to fill; when they're far apart (a wide photo in a
// tall box, a tall one in a wide box), show the whole photo over a soft blurred copy so nobody's face is cut off.
function fill(ctx, pic, x, y, w, h, { radius = 0, pad = 40, backdrop = [x, y, w, h] } = {}) {
  const mismatch = Math.max(pic.width / pic.height, w / h) / Math.min(pic.width / pic.height, w / h)
  // Trimming the top and bottom of a tall photo is gentler than trimming the sides of a wide one (faces sit high).
  if (mismatch < (pic.width / pic.height < w / h ? 1.45 : 1.3)) return cover(ctx, pic, x, y, w, h)
  const [bx, by, bw, bh] = backdrop
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip()
  ctx.filter = 'blur(40px) brightness(.55)'; cover(ctx, pic, bx - 60, by - 60, bw + 120, bh + 120); ctx.restore()
  const [pw, ph] = fit(pic, w - pad * 2, h - pad * 2), px = x + (w - pw) / 2, py = y + (h - ph) / 2
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, radius || 16); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore()
  ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, radius || 16); ctx.clip(); ctx.drawImage(pic, px, py, pw, ph); ctx.restore()
}
function tilted(ctx, cx, cy, deg, draw) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(deg * Math.PI / 180); draw(); ctx.restore() }
function card(ctx, pic, cx, cy, maxW, maxH, deg, { border = 0, borderColor = '#ffffff', radius = 20 } = {}) {
  const [w, h] = fit(pic, maxW - border * 2, maxH - border * 2), W = w + border * 2, H = h + border * 2
  tilted(ctx, cx, cy, deg, () => {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12
    ctx.fillStyle = borderColor; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, radius); ctx.fill(); ctx.restore()
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, Math.max(4, radius - border)); ctx.clip()
    ctx.drawImage(pic, -w / 2, -h / 2, w, h); ctx.restore()
  })
  return { x: cx - W / 2, y: cy - H / 2, w: W, h: H }
}
async function stickerAt(ctx, name, x, y, width, deg) {
  const img = await artwork(name), h = width * img.naturalHeight / img.naturalWidth
  tilted(ctx, x + width / 2, y + h / 2, deg, () => ctx.drawImage(img, -width / 2, -h / 2, width, h))
  return h
}
async function logoAt(ctx, name, cx, top, width) {      // a logo version from the kit, centered on cx; never tilted
  const img = await artwork(`logo-${name}`), h = width * img.naturalHeight / img.naturalWidth
  ctx.drawImage(img, cx - width / 2, top, width, h)
  return h
}
function tags(ctx, color, cx, y, size) {
  ctx.fillStyle = color; ctx.font = `700 ${size}px "DM Sans", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
  ctx.fillText('#Frostival  ·  @frostivaltexas', cx, y)
}

const FUN = {
  // Snapshot: a white-bordered print on Cream with the "Nice list" tag on its corner. Red wordmark.
  async nicelist(ctx, pic, W, H) {
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H)
    if (W > H) {
      const c = card(ctx, pic, W * 0.34, H / 2, W * 0.6, H * 0.84, -3, { border: 22 })
      await logoAt(ctx, 'wordmark-red', W * 0.8, H * 0.38, W * 0.27)
      tags(ctx, C.night, W * 0.8, H * 0.62, 34)
      await stickerAt(ctx, 'tag-nice-list', Math.max(-20, c.x - 50), Math.max(24 - 380 * 0.33, c.y + 30 - 380 * 0.67), 380, -6)   // the tag's pill sits in the middle third of its art
      return
    }
    const story = H / W > 1.5, foot = story ? H * 0.2 : H * 0.17
    const c = card(ctx, pic, W / 2, (H - foot) / 2 + 20, W * 0.84, H - foot - 120, -3, { border: 22 })
    const lh = await logoAt(ctx, 'wordmark-red', W / 2, H - foot + 40, W * 0.34)
    if (story) tags(ctx, C.night, W / 2, H - foot + 40 + lh + 70, 36)
    await stickerAt(ctx, 'tag-nice-list', Math.max(10, c.x - 50), Math.max(24 - W * 0.39 * 0.33, c.y + 30 - W * 0.39 * 0.67), W * 0.39, -6)   // on the corner, always fully in frame
  },
  // Night Glow: the photo edge to edge, a dark scrim, and one sentence: "We met Santa at" + the Frostival logo.
  async hohoho(ctx, pic, W, H) {
    const wide = W > H, story = H / W > 1.5
    const mismatch = Math.max(pic.width / pic.height, W / H) / Math.min(pic.width / pic.height, W / H)
    if (mismatch < 1.3) cover(ctx, pic, 0, 0, W, H)
    else {
      ctx.save(); ctx.filter = 'blur(40px) brightness(.55)'; cover(ctx, pic, -60, -60, W + 120, H + 120); ctx.restore()
      fill(ctx, pic, ...(wide ? [W * 0.4, 0, W * 0.6, H] : [0, 0, W, story ? H - 600 : H - 420]), { pad: 50, radius: 20, backdrop: [0, 0, W, H] })
    }
    const g = wide ? ctx.createLinearGradient(0, 0, W * 0.62, 0) : ctx.createLinearGradient(0, H * 0.5, 0, H)
    g.addColorStop(wide ? 1 : 0, 'rgba(11,22,38,0)'); g.addColorStop(wide ? 0 : 1, 'rgba(11,22,38,.95)')
    ctx.fillStyle = g; wide ? ctx.fillRect(0, 0, W * 0.62, H) : ctx.fillRect(0, H * 0.5, W, H * 0.5)
    const left = 64, px = 118
    const logoW = wide ? 520 : 470, logoH = logoW * 0.323
    const logoTop = wide ? H * 0.5 + 10 : story ? H - 300 - logoH : H - 80 - logoH
    const base = logoTop - 34
    ctx.font = `800 ${px}px Bricolage, "Arial Black", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
    const a = 'We met ', b = 'Santa', c = ' at'
    const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width
    ctx.fillStyle = C.cream; ctx.fillText(a, left, base)
    tilted(ctx, left + wa + wb / 2, base - 40, -1.5, () => { ctx.fillStyle = C.gold; ctx.fillRect(-wb / 2 - 14, -60, wb + 28, 116) })
    ctx.fillStyle = C.night; ctx.fillText(b, left + wa, base)
    ctx.fillStyle = C.cream; ctx.fillText(c, left + wa + wb, base)
    await logoAt(ctx, 'wordmark-cream', left + logoW / 2, logoTop, logoW)
    if (story) tags(ctx, C.gold, W / 2, H - 150, 38)
  },
  // Candy Red: a cream-bordered print on a Candy Red field, the on-red lockup. No sticker: the red is the punch.
  async candy(ctx, pic, W, H) {
    ctx.fillStyle = C.red; ctx.fillRect(0, 0, W, H)
    if (W > H) {
      card(ctx, pic, W * 0.34, H / 2, W * 0.58, H * 0.86, 2.5, { border: 20, borderColor: C.cream })
      await logoAt(ctx, 'lockup-onred', W * 0.81, H * 0.36, W * 0.27)
      tags(ctx, C.cream, W * 0.82, H * 0.7, 34)
      return
    }
    const story = H / W > 1.5, foot = story ? H * 0.22 : H * 0.215
    card(ctx, pic, W / 2, (H - foot) / 2 + 20, W * 0.86, H - foot - 100, 2.5, { border: 20, borderColor: C.cream })
    const lh = await logoAt(ctx, 'lockup-onred', W / 2, H - foot + (story ? 50 : 36), W * 0.44)
    if (story) tags(ctx, C.cream, W / 2, H - foot + 50 + lh + 70, 36)
  },
  // A postcard: Cream, the round red seal stamped on the corner, "Greetings from" over the midnight wordmark.
  async postcard(ctx, pic, W, H) {
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H)
    const wide = W > H, story = H / W > 1.5
    const box = wide ? [W * 0.66, H - 120] : [W - 100, story ? H * 0.68 : H * 0.79]
    const [w, h] = fit(pic, ...box), x = wide ? 60 + (box[0] - w) / 2 : (W - w) / 2, y = wide ? (H - h) / 2 : 60 + (box[1] - h) / 2
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip(); ctx.drawImage(pic, x, y, w, h); ctx.restore()
    const cx = wide ? W * 0.84 : W / 2, top = wide ? H * 0.38 : y + h + (story ? 120 : 70)
    ctx.fillStyle = C.red; ctx.font = '700 34px "DM Sans", Arial, sans-serif'; ctx.textBaseline = 'alphabetic'; spaced(ctx, 'GREETINGS FROM', cx, top, 6)
    const lh = await logoAt(ctx, 'wordmark-midnight', cx, top + 18, wide ? 380 : 340)
    if (story || wide) tags(ctx, C.night, cx, top + 18 + lh + 80, 32)
    await stickerAt(ctx, 'seal-red', Math.min(x + w - 120, W - 215), y + h - 110, 205, 12)   // bottom corner: faces sit higher
  },
  // Split: the photo on one side of a diagonal, a Candy Red stripe, Cream with the red lockup.
  async metsanta(ctx, pic, W, H) {
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H)
    if (W > H) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.62, 0); ctx.lineTo(W * 0.54, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip()
      fill(ctx, pic, 0, 0, W * 0.62, H, { pad: 50 }); ctx.restore()
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(W * 0.62, 0); ctx.lineTo(W * 0.645, 0); ctx.lineTo(W * 0.565, H); ctx.lineTo(W * 0.54, H); ctx.closePath(); ctx.fill()
      const lw = W * 0.3
      await logoAt(ctx, 'lockup-red', W * 0.8, (H - lw * 0.38) / 2, lw)
      return
    }
    const story = H / W > 1.5, yL = H * (story ? 0.7 : 0.77), yR = H * (story ? 0.64 : 0.667)
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, yR); ctx.lineTo(0, yL); ctx.closePath(); ctx.clip()
    fill(ctx, pic, 0, 0, W, yL, { pad: 50 }); ctx.restore()
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, yL); ctx.lineTo(W, yR); ctx.lineTo(W, yR + 50); ctx.lineTo(0, yL + 50); ctx.closePath(); ctx.fill()
    const lw = story ? W * 0.56 : W * 0.48, lh = lw * 0.38, top = yL + 50, room = H - top - (story ? 200 : 0)
    await logoAt(ctx, 'lockup-red', W / 2, top + (room - lh) / 2, lw)
    if (story) tags(ctx, C.night, W / 2, H - 150, 36)
  },
  // "Lights. Slides. Santa." with the hat on the red a: the logo, the photo, the line, the tags.
  async classic(ctx, pic, W, H, { cream, hat }) {
    const wide = W > H, story = H / W > 1.5
    const g = ctx.createRadialGradient(W / 2, H * 0.3, 60, W / 2, H * 0.5, Math.max(W, H))
    g.addColorStop(0, '#1b3358'); g.addColorStop(1, C.night)
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    if (wide) {
      rounded(ctx, pic, 60, 60, W * 0.58, H - 120, 28)
      const cx = W * 0.8
      fitWordmark(ctx, cream, cx, H * 0.26, 440)
      santaLine(ctx, hat, cx, H * 0.62, 84)
      tags(ctx, C.gold, cx, H * 0.62 + 90, 34)
      return
    }
    const logoTop = story ? 160 : 64, logoW = story ? 420 : 340
    fitWordmark(ctx, cream, W / 2, logoTop, logoW)
    const base = H - (story ? 240 : 150), top = logoTop + logoW * 0.33 + 50, bottom = base - (story ? 130 : 110)
    rounded(ctx, pic, 60, top, W - 120, bottom - top, 28)
    santaLine(ctx, hat, W / 2, base, story ? 92 : 80)
    tags(ctx, C.gold, W / 2, base + (story ? 100 : 80), story ? 40 : 34)
  },
  // Santa's Cottage: a cream print hugging the photo, the logo with its name and year.
  async cottage(ctx, pic, W, H) { await banded(ctx, pic, W, H) },
  // No frame: the photo itself (with its small corner logo) over a soft blurred copy, sized for the format.
  async none(ctx, pic, W, H) {
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H)
    ctx.save(); ctx.filter = 'blur(40px) brightness(.55)'; cover(ctx, pic, -60, -60, W + 120, H + 120); ctx.restore()
    const [w, h] = fit(pic, W, H)
    if (Math.max(w / W, h / H) > 0.97 && Math.min(w / W, h / H) > 0.9) return cover(ctx, pic, 0, 0, W, H)   // nearly the same shape: fill it
    ctx.drawImage(pic, (W - w) / 2, (H - h) / 2, w, h)
  },
}

/* ---------- round two (26 Nov 2026): 11 more frames Buck picked; none mention Santa's Cottage ---------- */
const L = { ...C, frost: '#5BC8F5', deep: '#1F86C7', heritage: '#A81D1D', pine: '#123F35', ink: '#0B1626', warm: '#FFE9A8' }
const DISPLAY = (px) => `800 ${px}px Bricolage, "Arial Black", sans-serif`
const BODY = (px, w = 700) => `${w} ${px}px "DM Sans", Arial, sans-serif`
const shapeOf = (W, H) => ({ wide: W > H, story: H / W > 1.5 })
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }
function say(ctx, str, x, y, { px, font = DISPLAY, color = L.ink, align = 'center', max = Infinity } = {}) {
  ctx.font = font(px); while (ctx.measureText(str).width > max && px > 12) { px -= 2; ctx.font = font(px) }
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(str, x, y)
  return px
}
function caps(ctx, str, cx, y, px, color, spacing = px * 0.18) {
  ctx.font = BODY(px); ctx.fillStyle = color; ctx.textBaseline = 'alphabetic'; spaced(ctx, str, cx, y, spacing)
}
async function logoHeight(name, width) { const img = await artwork(`logo-${name}`); return width * img.naturalHeight / img.naturalWidth }
// The logo with a caption under it, centered in a box.
async function brandBlock(ctx, [x, y, w, h], { logo, width, caption, color, px = 30, gap = 1.9 }) {
  width = Math.min(width, w)
  const lh = await logoHeight(logo, width), total = lh + (caption ? px * gap : 0), top = y + (h - total) / 2
  await logoAt(ctx, logo, x + w / 2, top, width)
  if (caption) caps(ctx, caption, x + w / 2, top + lh + px * gap, px, color)
}
// Photo area and brand area: brand under the photo (Post, Story) or beside it (Wide).
function areas(W, H, { m = 60, foot = 0.19, storyFoot = 0.2, side = 0.34, top = m } = {}) {
  const { wide, story } = shapeOf(W, H)
  if (wide) { const sw = W * side; return { wide, story, photo: [m, top, W - sw - m * 1.5, H - top - m], brand: [W - sw - m * 0.5, top, sw, H - top - m] } }
  const f = H * (story ? storyFoot : foot)
  return { wide, story, photo: [m, top, W - m * 2, H - f - top - m * 0.6], brand: [m, H - f - m * 0.4, W - m * 2, f] }
}
const center = ([x, y, w, h]) => [x + w / 2, y + h / 2]
// The photo's own shape fitted in an area, plus an inset on each side: [outer box, photo box].
function hug(pic, [x, y, w, h], ix, iy = ix) {
  const [pw, ph] = fit(pic, w - ix * 2, h - iy * 2), ow = pw + ix * 2, oh = ph + iy * 2, ox = x + (w - ow) / 2, oy = y + (h - oh) / 2
  return [[ox, oy, ow, oh], [ox + ix, oy + iy, pw, ph]]
}
const outside = ([x, y, w, h], px, py, pad = 0) => px < x - pad || px > x + w + pad || py < y - pad || py > y + h + pad
// A print hugging the photo's own shape, centered in a box.
function printIn(ctx, pic, box, { border = 0, color = '#ffffff', deg = 0, radius = 6 } = {}) {
  const [cx, cy] = center(box)
  return card(ctx, pic, cx, cy, box[2], box[3], deg, { border, borderColor: color, radius })
}
function glow(ctx, x, y, r, color, strength = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.save(); ctx.globalAlpha = strength; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore()
}
function bulb(ctx, x, y, r, color, { deg = 0, socket = L.pine } = {}) {
  glow(ctx, x, y + r * 0.4, r * 3.2, color, 0.5)
  tilted(ctx, x, y, deg, () => {
    ctx.fillStyle = socket; ctx.beginPath(); ctx.roundRect(-r * 0.42, -r * 0.55, r * 0.84, r * 0.75, 3); ctx.fill()
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, r * 0.9, r * 0.7, r * 1.05, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, r * 0.55, r * 0.16, r * 0.32, -0.4, 0, Math.PI * 2); ctx.fill()
  })
}
// Ticket names can arrive as GARCIA or garcia: tidy those into Garcia (leave McDonald and de la Cruz alone).
const tidyName = (n) => (n === n.toUpperCase() || n === n.toLowerCase()) ? n.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : n
const familyLine = () => (FAMILY ? `The ${tidyName(FAMILY)} family` : 'Our night with Santa')

const bokehBrand = (W, H) => { const b = areas(W, H, { m: 70, foot: 0.18, storyFoot: 0.2 }).brand; return [b[0] + b[2] * 0.2, b[1] + b[3] * 0.15, b[2] * 0.6, b[3] * 0.7] }


const MORE = {
  // Family Name: "The Garcia family" in the display face over the print (from their ticket; their own photos too).
  async family(ctx, pic, W, H) {
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, H)
    const { wide, story } = shapeOf(W, H)
    if (wide) {
      const a = areas(W, H, { m: 60, side: 0.38 })
      printIn(ctx, pic, a.photo, { border: 18, deg: -1.5 })
      const [bx, by, bw, bh] = a.brand, cx = bx + bw / 2
      caps(ctx, `MET SANTA · ${year}`, cx, by + bh * 0.3, 28, L.red)
      const lines = familyLine().split(' ')
      const first = lines.slice(0, -1).join(' '), last = lines.at(-1)
      say(ctx, first, cx, by + bh * 0.3 + 130, { px: 108, max: bw - 20 })
      say(ctx, last, cx, by + bh * 0.3 + 240, { px: 108, max: bw - 20 })
      await logoAt(ctx, 'wordmark-red', cx, by + bh * 0.72, 300)
      return
    }
    const head = story ? 330 : 230
    caps(ctx, `MET SANTA · ${year}`, W / 2, story ? 150 : 92, story ? 32 : 28, L.red)
    say(ctx, familyLine(), W / 2, story ? 270 : 190, { px: story ? 112 : 96, max: W - 120 })
    const foot = story ? 260 : 170
    printIn(ctx, pic, [70, head, W - 140, H - head - foot], { border: 18, deg: 1.5 })
    await logoAt(ctx, 'wordmark-red', W / 2, H - foot + (story ? 80 : 46), story ? 380 : 300)
  },

  // String Lights: a swag of colored bulbs across the top, a white-bordered print on Cream, the red wordmark.
  async stringlights(ctx, pic, W, H) {
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, H)
    const a = areas(W, H, { m: 64, top: 190, foot: 0.17, storyFoot: 0.19 })
    printIn(ctx, pic, a.photo, { border: 20, deg: -1.5 })
    const colors = [L.red, L.gold, L.frost, L.pine, L.deep]
    const swags = W > H ? 3 : 2, span = (W + 80) / swags
    ctx.strokeStyle = '#2b3a2f'; ctx.lineWidth = 4
    let k = 0
    for (let s = 0; s < swags; s++) {
      const x0 = -40 + span * s, y0 = 46, sag = 70
      ctx.beginPath()
      for (let t = 0; t <= 1.001; t += 0.02) { const px = x0 + span * t, py = y0 + sag * 4 * t * (1 - t); t ? ctx.lineTo(px, py) : ctx.moveTo(px, py) }
      ctx.stroke()
      for (let t = 0.1; t < 0.95; t += 0.2) { const px = x0 + span * t, py = y0 + sag * 4 * t * (1 - t); bulb(ctx, px, py + 12, 17, colors[k++ % colors.length], { deg: (t - 0.5) * 30 }) }
    }
    await brandBlock(ctx, a.brand, { logo: 'wordmark-red', width: a.wide ? 440 : a.story ? 440 : 330 })
  },

  // Candy Cane: red-and-cream stripes, a cream-bordered print, the logo on a cream label.
  async candycane(ctx, pic, W, H) {
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, H)
    tilted(ctx, W / 2, H / 2, -35, () => { ctx.fillStyle = L.red; const d = Math.hypot(W, H); for (let x = -d; x < d; x += 120) ctx.fillRect(x, -d, 60, d * 2) })
    const a = areas(W, H, { m: 70, foot: 0.18, storyFoot: 0.19 })
    printIn(ctx, pic, a.photo, { border: 24, color: L.cream, deg: 2 })
    const [bx, by, bw, bh] = a.brand, lw = a.wide ? 420 : a.story ? 460 : 360
    const lh = await logoHeight('wordmark-red', lw), pw = lw + 110, ph = lh + 90
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 24; ctx.fillStyle = L.cream
    ctx.beginPath(); ctx.roundRect(bx + (bw - pw) / 2, by + (bh - ph) / 2, pw, ph, 26); ctx.fill(); ctx.restore()
    await logoAt(ctx, 'wordmark-red', bx + bw / 2, by + (bh - lh) / 2, lw)
  },

  // Buffalo Plaid: red-and-midnight checks, a cream print, the logo on a sewn-in cream label.
  async plaid(ctx, pic, W, H) {
    ctx.fillStyle = L.red; ctx.fillRect(0, 0, W, H)
    const s = 90
    ctx.fillStyle = 'rgba(11,22,38,.55)'
    for (let x = 0; x < W; x += s * 2) ctx.fillRect(x, 0, s, H)
    for (let y = 0; y < H; y += s * 2) ctx.fillRect(0, y, W, s)
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3
    for (let x = s / 2; x < W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
    const a = areas(W, H, { m: 70, foot: 0.17, storyFoot: 0.18 })
    printIn(ctx, pic, a.photo, { border: 22, color: L.cream, deg: -2 })
    const [bx, by, bw, bh] = a.brand, lw = a.wide ? 440 : a.story ? 480 : 400
    const lh = await logoHeight('wordmark-red', lw), pw = lw + 90, ph = lh + 72, px = bx + (bw - pw) / 2, py = by + (bh - ph) / 2
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.fillStyle = L.cream; ctx.fillRect(px, py, pw, ph); ctx.restore()
    ctx.setLineDash([12, 9]); ctx.strokeStyle = L.red; ctx.lineWidth = 3; ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28); ctx.setLineDash([])
    await logoAt(ctx, 'wordmark-red', bx + bw / 2, py + 36, lw)
  },

  // Frosted Window: the photo edge to edge, frost creeping in from the corners and along the bottom, the midnight logo.
  async frosted(ctx, pic, W, H) {
    const { wide, story } = shapeOf(W, H)
    const mismatch = Math.max(pic.width / pic.height, W / H) / Math.min(pic.width / pic.height, W / H)
    if (mismatch < (pic.width / pic.height < W / H ? 1.45 : 1.3)) cover(ctx, pic, 0, 0, W, H)
    else {
      ctx.fillStyle = '#e9f2fa'; ctx.fillRect(0, 0, W, H)
      const room = wide ? H - 250 : H - (story ? 480 : 320)
      const [pw, ph] = fit(pic, W - 80, room - 40); ctx.drawImage(pic, (W - pw) / 2, 40 + (room - 40 - ph) / 2, pw, ph)
    }
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.min(W, H) * 0.55)
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.45, 'rgba(240,248,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    }
    const band = wide ? 230 : story ? 420 : 300
    const g = ctx.createLinearGradient(0, H - band - 80, 0, H)
    g.addColorStop(0, 'rgba(246,250,255,0)'); g.addColorStop(0.45, 'rgba(246,250,255,.9)'); g.addColorStop(1, 'rgba(246,250,255,1)')
    ctx.fillStyle = g; ctx.fillRect(0, H - band - 80, W, band + 80)
    const flake = await artwork('flake-cream'), rnd = seeded(7)
    for (const [x, y] of [[0, 0], [W, 0], [0, H - band], [W, H - band]]) for (let k = 0; k < 5; k++) {
      const sz = 30 + rnd() * 60, dx = (rnd() * 0.22) * Math.min(W, H), dy = (rnd() * 0.22) * Math.min(W, H)
      ctx.save(); ctx.globalAlpha = 0.75; ctx.filter = 'brightness(1.05)'; ctx.drawImage(flake, x ? x - dx - sz : dx, y ? y - dy - sz : dy, sz, sz); ctx.restore()
    }
    const lw = wide ? 360 : story ? 420 : 340, lh = await logoHeight('wordmark-midnight', lw)
    await logoAt(ctx, 'wordmark-midnight', W / 2, H - (story ? 270 : wide ? 80 : 100) - lh, lw)
  },

  // Big Flake: Frost blue fading to Deep, one huge pale snowflake behind a white-bordered print.
  async icy(ctx, pic, W, H) {
    const g = ctx.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, L.frost); g.addColorStop(1, L.deep)
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const flake = await artwork('flake-cream'), s = Math.max(W, H) * 0.95
    ctx.save(); ctx.globalAlpha = 0.16; tilted(ctx, W * 0.62, H * 0.42, 12, () => ctx.drawImage(flake, -s / 2, -s / 2, s, s)); ctx.restore()
    const a = areas(W, H, { m: 70, foot: 0.18, storyFoot: 0.2 })
    printIn(ctx, pic, a.photo, { border: 16, deg: 1.5, radius: 18 })
    await brandBlock(ctx, a.brand, { logo: 'wordmark-cream', width: a.wide ? 440 : a.story ? 460 : 360 })
  },

  // Bokeh Night: Midnight full of soft out-of-focus lights in brand colors, a rounded photo, the cream logo.
  async bokeh(ctx, pic, W, H) {
    ctx.fillStyle = L.night; ctx.fillRect(0, 0, W, H)
    const rnd = seeded(3), cols = [L.red, L.gold, L.frost, L.warm]
    for (let k = 0; k < 46; k++) {
      const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 120, c = cols[k % cols.length]
      if (!outside(bokehBrand(W, H), x, y)) continue
      const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = 0.18 + rnd() * 0.25; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
    }
    ctx.globalAlpha = 1
    const a = areas(W, H, { m: 70, foot: 0.18, storyFoot: 0.2 }), [x, y, w, h] = a.photo
    rounded(ctx, pic, x, y, w, h, 30)
    await brandBlock(ctx, a.brand, { logo: 'wordmark-cream', width: a.wide ? 440 : a.story ? 460 : 360 })
  },

  // Big Year: the year in huge red type, the print overlapping it, the midnight wordmark on top.
  async bigyear(ctx, pic, W, H) {
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, H)
    const { wide, story } = shapeOf(W, H)
    if (wide) {
      ctx.textAlign = 'center'; ctx.fillStyle = L.red
      const px = 420; ctx.font = DISPLAY(px)
      ctx.fillText(year.slice(0, 2), W * 0.78, H * 0.5); ctx.fillText(year.slice(2), W * 0.78, H * 0.5 + px * 0.82)
      printIn(ctx, pic, [60, 60, W * 0.62, H - 120], { border: 18, deg: -2 })
      await logoAt(ctx, 'wordmark-midnight', W * 0.78, 70, 330)
      return
    }
    const logoW = story ? 400 : 320, lh = await logoHeight('wordmark-midnight', logoW), top = story ? 120 : 60
    await logoAt(ctx, 'wordmark-midnight', W / 2, top, logoW)
    let px = 600; ctx.font = DISPLAY(px); while (ctx.measureText(year).width > W * 0.96) { px -= 10; ctx.font = DISPLAY(px) }
    const m = ctx.measureText(year), digits = m.actualBoundingBoxAscent, base = H - (story ? 150 : 56)
    ctx.textAlign = 'center'; ctx.fillStyle = L.red; ctx.fillText(year, W / 2, base)
    const ptop = top + lh + 46
    printIn(ctx, pic, [80, ptop, W - 160, base - Math.max(digits, px * 0.7) * 0.72 - ptop], { border: 18, deg: 2 })
  },

  // Magazine Cover: a cream masthead with the red wordmark, the photo below, cover lines in the corner.
  async cover(ctx, pic, W, H) {
    const { wide, story } = shapeOf(W, H)
    const mast = wide ? 210 : story ? 330 : 250
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, mast)
    fill(ctx, pic, 0, mast, W, H - mast, { pad: 40 })
    const lh = mast - (wide ? 90 : 110), lw = lh / (await logoHeight('wordmark-red', 100)) * 100
    await logoAt(ctx, 'wordmark-red', W / 2, 26, lw)
    caps(ctx, `WINTER ${year}  ·  ARLINGTON, TEXAS  ·  THE SANTA ISSUE`, W / 2, mast - 22, wide ? 18 : 20, L.ink, 3)
    const g = ctx.createLinearGradient(0, H - (story ? 700 : 480), 0, H)
    g.addColorStop(0, 'rgba(11,22,38,0)'); g.addColorStop(1, 'rgba(11,22,38,.92)')
    ctx.fillStyle = g; ctx.fillRect(0, H - (story ? 700 : 480), W, story ? 700 : 480)
    const left = 60, base = H - (story ? 230 : 80)
    ctx.textAlign = 'left'; ctx.font = BODY(26); ctx.fillStyle = L.gold; ctx.fillText('EXCLUSIVE', left, base - 128)
    say(ctx, 'We met Santa.', left, base - 30, { px: wide ? 110 : 120, color: L.cream, align: 'left', max: W * 0.8 })
    say(ctx, 'The whole family, on the nice list', left, base + 20, { px: 32, font: (p) => BODY(p, 400), color: L.cream, align: 'left' })
  },

  // North Pole Mail: an airmail envelope border, "Special delivery from" over the midnight wordmark.
  async airmail(ctx, pic, W, H) {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)
    const b = 34
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(b, b, W - b * 2, H - b * 2); ctx.clip('evenodd')
    tilted(ctx, W / 2, H / 2, 45, () => { const d = Math.hypot(W, H); const cols = [L.red, '#ffffff', L.deep, '#ffffff']; for (let x = -d, i = 0; x < d; x += 44, i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(x, -d, 44, d * 2) } })
    ctx.restore()
    ctx.fillStyle = L.cream; ctx.fillRect(b, b, W - b * 2, H - b * 2)
    const a = areas(W, H, { m: 90, foot: 0.2, storyFoot: 0.21, top: 150 })
    caps(ctx, 'VIA NORTH POLE AIR MAIL', a.wide ? W / 2 : W / 2, 112, 30, L.deep)
    printIn(ctx, pic, a.photo, { border: 16, deg: -1 })
    const [bx, by, bw, bh] = a.brand, cx = bx + bw / 2, lw = a.wide ? 400 : a.story ? 440 : 340
    const lh = await logoHeight('wordmark-midnight', lw), top = by + (bh - lh - 56) / 2
    say(ctx, 'Special delivery from', cx, top + 30, { px: 34, font: (p) => BODY(p, 400), color: L.ink })
    await logoAt(ctx, 'wordmark-midnight', cx, top + 56, lw)
  },

  // Postage Stamp: the photo as a perforated stamp, a postmark over its bottom corner, the midnight wordmark.
  async stamp(ctx, pic, W, H) {
    ctx.fillStyle = L.cream; ctx.fillRect(0, 0, W, H)
    const a = areas(W, H, { m: 90, foot: 0.17, storyFoot: 0.19 })
    const [bw, bh] = [a.photo[2] - 40, a.photo[3] - 90]
    const [w, h] = fit(pic, bw, bh), sw = w + 40, sh = h + 90
    const [cx, cy] = center(a.photo), x = cx - sw / 2, y = cy - sh / 2
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, sw, sh); ctx.restore()
    ctx.fillStyle = L.cream; const r = 9, gap = 30
    for (let xx = x; xx <= x + sw; xx += gap) for (const yy of [y, y + sh]) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill() }
    for (let yy = y; yy <= y + sh; yy += gap) for (const xx of [x, x + sw]) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill() }
    ctx.drawImage(pic, x + 20, y + 20, w, h)
    caps(ctx, `FROSTIVAL · ${year}`, cx - sw / 2 + 130, y + sh - 26, 22, L.red, 3)
    say(ctx, '25¢', x + sw - 50, y + sh - 22, { px: 34, color: L.ink })
    const pmx = Math.min(x + sw - 30, W - 130), pmy = y + h - 40
    ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = L.red; ctx.fillStyle = L.red; ctx.lineWidth = 5
    ctx.beginPath(); ctx.arc(pmx, pmy, 118, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(pmx, pmy, 100, 0, Math.PI * 2); ctx.stroke()
    ctx.textAlign = 'center'; ctx.font = BODY(22); ctx.fillText('NORTH POLE', pmx, pmy - 26); ctx.font = DISPLAY(48); ctx.fillText(year, pmx, pmy + 24)
    ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { const yy = pmy - 36 + k * 24; ctx.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const xx = pmx - 260 + t * 140; t ? ctx.lineTo(xx, yy + Math.sin(t * 12) * 6) : ctx.moveTo(xx, yy) } ctx.stroke() }
    ctx.restore()
    await brandBlock(ctx, a.brand, { logo: 'wordmark-midnight', width: a.wide ? 400 : a.story ? 440 : 330 })
  },
}
Object.assign(FUN, MORE)

// The photo fitted whole inside a box, rounded, with a soft shadow (dark letterbox when the shape differs).
function rounded(ctx, pic, x, y, w, h, r) {
  const [pw, ph] = fit(pic, w, h), px = x + (w - pw) / 2, py = y + (h - ph) / 2
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore()
  ctx.save(); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, r); ctx.clip(); ctx.drawImage(pic, px, py, pw, ph); ctx.restore()
}
// "Lights. Slides. Santa." centered on cx, with the hat on the red a.
function santaLine(ctx, hat, cx, base, px) {
  ctx.font = `800 ${px}px Bricolage, "Arial Black", sans-serif`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'
  const line = 'Lights. Slides. ', w1 = ctx.measureText(line).width, w2 = ctx.measureText('Santa.').width, x0 = cx - (w1 + w2) / 2
  ctx.fillStyle = C.cream; ctx.fillText(line, x0, base)
  ctx.fillStyle = C.red; ctx.fillText('Santa.', x0 + w1, base)
  const aX = x0 + w1 + ctx.measureText('Sant').width, size = px * 0.95
  ctx.save(); ctx.translate(aX + size * 0.38, base - px * 0.6); ctx.rotate(0.3)
  ctx.drawImage(hat, -size * 0.32, -size * 0.55, size, size); ctx.restore()
}
// Santa's Cottage: a print whose border hugs the photo's own shape, centered on Cream, with the logo, "SANTA'S
// COTTAGE" and the year below it (beside it on Wide). Story and Wide get a bigger logo than Post.
async function banded(ctx, pic, W, H) {
  const wide = W > H, story = H / W > 1.5
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H)
  const border = Math.round(Math.min(W, H) * 0.03)
  const markW = wide ? 540 : story ? 560 : 380, mh = markW * 0.323
  const nameSize = wide ? 40 : story ? 42 : 30, nameGap = Math.round(nameSize * 1.75)
  const block = mh + nameGap
  const margin = Math.round(Math.min(W, H) * 0.06)
  let x, y, w, h, cx, logoTop
  if (wide) {
    const room = W * 0.62
    ;[w, h] = fit(pic, room - margin * 2 - border * 2, H - margin * 2 - border * 2)
    x = margin + border + (room - margin * 2 - border * 2 - w) / 2; y = (H - h) / 2
    cx = room + (W - room) / 2; logoTop = (H - block) / 2
  } else {
    const gap = Math.round(H * (story ? 0.075 : 0.05))      // Story: the logo sits a little lower under the print
    ;[w, h] = fit(pic, W - margin * 2 - border * 2, H - margin * 2 - border * 2 - gap - block)
    const total = h + border * 2 + gap + block, top = (H - total) / 2 + (story ? H * 0.02 : 0)
    x = (W - w) / 2; y = top + border; cx = W / 2; logoTop = y + h + border + gap
  }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - border, y - border, w + border * 2, h + border * 2); ctx.restore()
  ctx.drawImage(pic, x, y, w, h)
  await logoAt(ctx, 'wordmark-midnight', cx, logoTop, markW)
  ctx.fillStyle = C.red; ctx.font = `700 ${nameSize}px "DM Sans", Arial, sans-serif`; ctx.textBaseline = 'alphabetic'
  spaced(ctx, `SANTA’S COTTAGE · ${year}`, cx, logoTop + mh + nameGap, nameSize * 0.17)
}

// scale < 1 draws the same design smaller (the picker's previews); the layout is the same at any scale.
async function drawFrame(kind, i, scale = 1) {
  const [fmt, style] = kind.includes(':') ? kind.split(':') : ['post', kind]
  const [{ cream, dark, hat }, blob] = await Promise.all([brandKit(), photo(i, style === 'none' ? 'full' : 'clean')])
  const pic = await upright(blob)
  const canvas = document.createElement('canvas')
  const [W, H] = SIZES[fmt]
  canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  await FUN[style](ctx, pic, W, H, { cream, dark, hat })
  return new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', scale < 1 ? 0.8 : 0.92))
}

/* ---------- the picker's previews: this photo in every frame, drawn small in the background ---------- */
const previews = new Map()                              // `${photo}:${frame}` -> object URL
let previewRun = 0
async function renderPreviews() {
  const run = ++previewRun, photoAt = at
  for (const b of framesEl.querySelectorAll('[data-frame]')) {
    if (run !== previewRun) return                      // the photo or size changed: start over for the new one
    const kind = b.dataset.frame, key = `${photoAt}:${kind}`, thumb = b.querySelector('img')
    if (!previews.has(key)) {
      try {
        if (kind === 'none') previews.set(key, items[photoAt].full)
        else previews.set(key, URL.createObjectURL(await drawFrame(kind, photoAt, 0.2)))
      } catch { continue }
      if (run !== previewRun) return
    }
    thumb.src = previews.get(key)
    await new Promise((r) => setTimeout(r, 0))          // let taps through between previews
  }
}

/* ---------- the full-size view ---------- */
function toast(msg, ms = 4200) {
  toastEl.textContent = msg; toastEl.hidden = false
  clearTimeout(toast.t); toast.t = setTimeout(() => { toastEl.hidden = true }, ms)
}
const fileName = () => `Frostival-${frame === 'none' ? '' : `${frame.split(':').pop()}-`}${at + 1}.jpg`

async function prepare() {
  const key = `${at}:${frame}`
  if (readyKey === key && ready) return ready
  const mine = ++drawing
  readyKey = key; ready = null
  busy.hidden = frame === 'none'
  try {
    const blob = frame === 'none' ? await photo(at, 'full') : await drawFrame(frame, at)
    if (mine !== drawing) return null
    ready = new File([blob], fileName(), { type: 'image/jpeg' })
    if (frame !== 'none') img.src = URL.createObjectURL(blob)
    return ready
  } catch {
    if (mine === drawing) toast('That frame didn’t load. Try again.')
    return null
  } finally { if (mine === drawing) busy.hidden = true }
}

function show(i) {
  at = (i + items.length) % items.length
  if (frame === 'none') img.src = items[at].full
  img.alt = 'Your photo'
  for (const id of ['lbPrev', 'lbNext']) document.getElementById(id).hidden = items.length < 2
  prepare().then(() => renderPreviews())               // the chosen frame first, then the previews
}
// The picker: a Post / Story / Wide switch, then that size's frames.
let format = 'post'
const framesEl = document.getElementById('frames')
const keyOf = (fmt, style) => (fmt === 'post' && style === 'none' ? 'none' : `${fmt}:${style}`)   // Post's No frame is the photo as taken
function renderFrames() {
  framesEl.innerHTML = ''
  framesEl.dataset.format = format
  for (const [style, label] of FORMATS[format]) {
    const b = Object.assign(document.createElement('button'), { type: 'button' })
    b.innerHTML = '<span class="fr__thumb"><img alt=""></span><span class="fr__name"></span>'
    b.querySelector('.fr__name').textContent = label
    b.setAttribute('role', 'radio'); b.setAttribute('aria-label', label); b.dataset.frame = keyOf(format, style)
    b.setAttribute('aria-checked', String(b.dataset.frame === frame))
    b.addEventListener('click', () => pick(b.dataset.frame))
    framesEl.append(b)
  }
  if (lb.open) setTimeout(renderPreviews, 50)
}
function pick(kind) {
  frame = kind
  framesEl.querySelectorAll('[data-frame]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.frame === kind)))
  if (kind === 'none') img.src = items[at].full
  prepare()
}
document.querySelectorAll('[data-format]').forEach((t) => t.addEventListener('click', () => {
  format = t.dataset.format
  document.querySelectorAll('[data-format]').forEach((x) => x.setAttribute('aria-selected', String(x === t)))
  renderFrames()
  // Keep the same design when this size has it; otherwise start with the size's first frame.
  const style = frame.includes(':') ? frame.split(':')[1] : frame
  const same = FORMATS[format].find(([s]) => s === style)
  pick(keyOf(format, same ? style : FORMATS[format][0][0]))
}))
renderFrames()

shots.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); show(i); lb.showModal() }))
document.getElementById('lbPrev')?.addEventListener('click', () => show(at - 1))
document.getElementById('lbNext')?.addEventListener('click', () => show(at + 1))
document.getElementById('lbClose')?.addEventListener('click', () => lb.close())
lb?.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1) })
let x0 = null
lb?.querySelector('.lb__stage')?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX }, { passive: true })
lb?.querySelector('.lb__stage')?.addEventListener('touchend', (e) => {
  if (x0 === null) return
  const dx = e.changedTouches[0].clientX - x0
  if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1))
  x0 = null
})

// A photo from their own phone goes straight into the frames; nothing is uploaded.
document.querySelectorAll('[data-own-photo]').forEach((input) => input.addEventListener('change', (e) => {
  const files = [...(e.target.files || [])].filter((f) => f.type.startsWith('image/'))
  e.target.value = ''
  if (!files.length) return
  const first = items.length
  for (const file of files) items.push({ blob: file, full: URL.createObjectURL(file) })
  if (frame === 'none') pick(keyOf(format, 'candy'))
  show(first)
  if (!lb.open) lb.showModal()
  window.dataLayer && dataLayer.push({ event: 'frame_photo_added', photos: files.length })
}))

function download(file) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
  document.body.append(a); a.click(); a.remove()
}

// Share and Save use the file prepared when the photo or frame was picked, so the share sheet opens
// straight from the tap (iPhones refuse it after a wait).
document.getElementById('lbShare')?.addEventListener('click', async () => {
  const file = ready ?? await prepare()
  if (!file) return
  const copied = navigator.clipboard?.writeText(CAPTION).then(() => true, () => false) ?? Promise.resolve(false)
  if (canShareFiles([file])) {
    try {
      const sharing = navigator.share({ files: [file] })
      toast((await copied) ? 'Caption copied. Pick Instagram, then paste it in.' : `Pick Instagram. Caption: ${CAPTION}`, 7000)
      await sharing
    } catch (e) { if (e?.name !== 'AbortError') toast('Sharing didn’t work. Use Save, then post it from Instagram.') }
  } else {
    download(file)
    toast((await copied) ? 'Saved, and the caption is copied. Post it on Instagram and paste the caption.' : `Saved. Post it on Instagram with: ${CAPTION}`, 8000)
  }
})
document.getElementById('lbSave')?.addEventListener('click', async () => {
  const file = ready ?? await prepare()
  if (!file) return
  if (canShareFiles([file])) {
    try { await navigator.share({ files: [file] }); toast('Tip: choose “Save Image” to put it in Photos.') } catch (e) { if (e?.name !== 'AbortError') download(file) }
  } else download(file)
})

