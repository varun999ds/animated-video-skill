// Thumbnail engine (the default look, references/THUMBNAILS.md): one big subject, a short heavy-outline headline, the logo
// on a dark tile. No emojis, arrows, rings or badges. Output is TALL only (1080x1920, 9:16).
// A project's own thumb/art.js draws the five designs; without it (or if it fails) the frame layouts below are used.
export async function run(cfg, art) {        // art: the project's thumb/art.js module, imported by the page
  const { d } = cfg, W = 1080, H = 1920;
  const cv = document.getElementById('cv'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), TAU = Math.PI * 2, INK = '#1A1A1E', YELLOW = '#FFD43B';
  const T = { ctx, W, H, d, TAU, INK, YELLOW };

  // ---------- drawing helpers ----------
  T.fill = (c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
  T.grad = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  T.vertical = (stops) => T.fill(T.grad(0, 0, 0, H, stops));
  /** soft round light; c = '#RRGGBB' */
  T.glow = (x, y, r, c, a = 1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
  T.rays = (x, y, a = 0.09, n = 20) => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { ctx.rotate(TAU / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2400, -2400 * Math.tan(1.1 / n)); ctx.lineTo(2400, 2400 * Math.tan(1.1 / n)); ctx.closePath(); ctx.fill(); } ctx.restore(); };
  T.stripes = (a = 0.14, gap = 150, w = 34) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = w; for (let i = -12; i < 26; i++) { ctx.beginPath(); ctx.moveTo(i * gap, H + 100); ctx.lineTo(i * gap + H * 0.55, -100); ctx.stroke(); } ctx.restore(); };
  T.tiles = (a = 0.13, step = 180, w = 8) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = w; for (let x = 0; x < W + step; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H + step; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); };
  /** run fn() moved to (x, y), scaled and rotated */
  T.at = (x, y, s, rot, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
  /** headline: lines [{t, c, k}] each shrunk to fit maxW, thick outline and hard drop shadow; (x, y) = centre of the block */
  T.head = (lines, x, y, maxW, size, o = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.letterSpacing = '-2px';
    const font = (s) => `900 ${s}px ThumbFont, 'Arial Black', sans-serif`;
    let m = lines.map((l) => { const s0 = size * (l.k || 1); ctx.font = font(s0); const w = ctx.measureText(l.t).width + s0 * 0.2; return { ...l, s: Math.min(s0, s0 * maxW / w) }; });
    let total = m.reduce((a, l) => a + l.s * 0.98, 0);
    if (o.maxH && total > o.maxH) { m = m.map((l) => ({ ...l, s: l.s * o.maxH / total })); total = o.maxH; }
    let yy = -total / 2;
    for (const l of m) {
      yy += l.s * 0.98; ctx.font = font(l.s); const by = yy - l.s * 0.14;
      if (o.outline !== false) { ctx.strokeStyle = o.stroke || INK; ctx.lineWidth = l.s * 0.2; ctx.strokeText(l.t, 0, by + l.s * 0.07); ctx.strokeText(l.t, 0, by); }
      ctx.fillStyle = l.c || '#fff'; ctx.fillText(l.t, 0, by);
    }
    ctx.restore();
  };
  /** this design's headline from script.json thumb.hooks colours alternating */
  T.lines = (colors = ['#fff', YELLOW], k = []) => cfg.hook.map((t, i) => ({ t, c: colors[i % colors.length], k: k[i] || 1 }));

  // ---------- frames of the video ----------
  const load = (u) => new Promise((res) => { if (!u) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u; });   // not decode(): it can stall headless Chrome
  T.frames = await Promise.all(cfg.bg.map(load)); T.focus = cfg.focus;
  /** draw frame i into the box, filling it, zoomed z, with its subject placed as near (px, py) (fractions of the box) as the frame allows */
  T.frame = (i, x, y, w, h, z = 1, px = 0.5, py = 0.5, filter = 'saturate(1.35) contrast(1.08)') => {
    const im = T.frames[i]; if (!im) return;
    const k = Math.max(w / im.width, h / im.height) * z, sw = w / k, sh = h / k, r = im.width / 1080, [fx, fy] = T.focus[i];
    const sx = Math.max(0, Math.min(im.width - sw, fx * r - sw * px)), sy = Math.max(0, Math.min(im.height - sh, fy * r - sh * py));
    ctx.save(); ctx.filter = filter; ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h); ctx.restore();
  };

  // ---------- the frame layouts (fallback) ----------
  const i = d - 1;
  const scrim = (c) => { ctx.fillStyle = T.grad(0, 0, 0, 880, [[0, c], [0.66, c], [1, c + '00']]); ctx.fillRect(0, 0, W, 880); };
  const title = (colors, rot = -0.04) => T.head(T.lines(colors), 540, 450, 970, 220, { rot, maxH: 520 });
  const full = (z, filter) => T.frame(i, 0, 0, W, H, z, 0.5, 0.6, filter);
  const card = (bw, edge, rot, z) => {
    const cx = 540, cy = 1195, w = 880, h = 960;
    T.at(cx, cy, 1, rot, () => {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.beginPath(); ctx.roundRect(-w / 2 - bw, -h / 2 - bw, w + bw * 2, h + bw * 2, 64); ctx.fillStyle = edge; ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 64 - bw / 2); ctx.clip(); T.frame(i, -w / 2, -h / 2, w, h, z); ctx.restore();
    });
  };
  const LAYOUTS = [
    () => { T.fill('#0B6FD6'); full(1.3); scrim('#0B6FD6'); title(['#fff', YELLOW]); },
    () => { T.fill('#050B16'); full(1.25, 'saturate(1.5) contrast(1.2) brightness(.92)'); scrim('#050B16'); title([YELLOW, '#fff'], 0); },
    () => {                                                          // two moments of the video side by side
      const j = (i + 2) % T.frames.length, y = 700, h = H - y;
      T.vertical([[0, '#4B1FB8'], [1, '#6C35E0']]);
      T.frame(i, 0, y, W / 2, h, 1.25); T.frame(j, W / 2, y, W / 2, h, 1.25);
      ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 9, y, 18, h); ctx.fillRect(0, y - 14, W, 14);
      T.head(T.lines(['#fff', YELLOW]), 540, 440, 970, 210, { maxH: 440 });
    },
    () => { T.vertical([[0, '#FF6A2B'], [1, '#C81E3A']]); T.stripes(); card(18, '#fff', 0.05, 1.3); title(['#fff', YELLOW], -0.05); },
    () => { T.vertical([[0, '#0F9C8E'], [1, '#063E52']]); T.tiles(); card(18, YELLOW, -0.045, 1.15); title(['#fff', YELLOW], -0.05); },
  ];

  if (document.fonts && cfg.font) { try { const f = new FontFace('ThumbFont', `url(${cfg.font})`, { weight: '900' }); await f.load(); document.fonts.add(f); } catch { /* Arial Black */ } }
  let state = 'frames';
  if (art) {
    try {
      await art.setup?.(T);
      const draw = art.default?.[i];
      if (draw) { ctx.save(); await draw(T); ctx.restore(); state = 'art'; }
    } catch (e) { state = 'error ' + String(e && e.message || e).replace(/[<>&]/g, ' '); ctx.reset(); }
  }
  if (state !== 'art') LAYOUTS[i]();
  const logo = await load(cfg.logo);
  if (logo) {
    const L = 170, x = 36, y = H - L - 150;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(x, y, L, L, L * 0.2); ctx.fillStyle = '#0E1A2B'; ctx.fill(); ctx.shadowBlur = 0; ctx.drawImage(logo, x, y, L, L); ctx.restore();
  }
  document.title = state;
}
