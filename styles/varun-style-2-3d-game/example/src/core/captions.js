// VarunStyle1 captions: the viral short-form look. 1-3 words at a time, ALL CAPS, Inter Black, tight and heavy, white with the
// word being SPOKEN lit up in electric yellow and popping slightly, a thick ink outline + soft drop shadow, no box.
// Sits in the lower third (y 1340), inside the safe zone of every app. A script line may set "caps": "WHAT HAPPENS | IF YOU"
// to choose the chunks (the number of words in each chunk is what counts); otherwise chunks are made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1340, size: 96, maxW: 940, hi: '#FFE14D', hi2: '#3DF2C4' };
let caps = [];
const norm = (s) => String(s).replace(/[*]/g, '');

function autoChunks(words) {
  const out = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(i); const len = cur.map((k) => words[k]).join(' ').length, end = /[,.!?;:]$/.test(w);
    if (end || cur.length >= 3 || len >= 15 || (cur.length === 2 && len >= 11)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean), spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    let groups;
    if (ln.caps) { let k = 0; groups = ln.caps.split('|').map((c) => c.trim().split(/\s+/).filter(Boolean).length).filter((n) => n).map((n) => { const g = []; for (let j = 0; j < n && k < spoken.length; j++) g.push(k++); return g; }); if (k < spoken.length) groups.push(spoken.slice(k).map((_, j) => k + j)); }
    else groups = autoChunks(spoken);
    groups.filter((g) => g.length).forEach((g) => caps.push({ line: i, s: ws[g[0]].s - 0.03, words: g.map((k) => ({ txt: norm(spoken[k]).toUpperCase(), s: ws[k].s - 0.02, emph: /\*/.test(spoken[k]) })) }));
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.5 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  // script.capsMap shows digits for spoken number words: { "TWENTY SIX BILLION": "26 BILLION" } (a chunk must match the key)
  const key = (c) => c.words.map((w) => w.txt.replace(/[.,!?;:]+$/, '')).join(' ');
  caps.forEach((c) => { const to = script.capsMap && script.capsMap[key(c)]; if (to) { const parts = to.split(' '); c.words = parts.map((txt, j) => ({ ...c.words[Math.min(j, c.words.length - 1)], txt })); } });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: c.words.map((w, j) => ({ txt: w.txt, hi: j === 0 })) }));

/** draw a caption chunk: words = ['WHAT', 'HAPPENS'], active = index lit yellow (-1 none), pop 0..1 = how far into its pop animation */
export function captionText(words, active = 0, x = 540, y = CAP.y, pop = 1) {
  const list = Array.isArray(words) ? words : String(words).toUpperCase().split(/\s+/);
  ctx.save(); ctx.font = `900 ${CAP.size}px Inter`; ctx.letterSpacing = '-2px'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  const sp = CAP.size * 0.42, ws = list.map((w) => ctx.measureText(w).width), total = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1), fit = Math.min(1, CAP.maxW / total);
  ctx.translate(x, y); ctx.scale(fit, fit);
  const place = (fn) => { let px = -total / 2; list.forEach((w, i) => { const on = i === active, k = on ? lerp(0.82, 1.1, eob(pop)) : 1; ctx.save(); ctx.translate(px + ws[i] / 2, 0); ctx.scale(k, k); fn(w, i, on); ctx.restore(); px += ws[i] + sp; }); };
  place((w, i) => { ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillText(w, -ws[i] / 2 + 4, 10); ctx.lineWidth = 18; ctx.strokeStyle = "#0A0B14"; ctx.strokeText(w, -ws[i] / 2, 0); });
  place((w, i, on) => { ctx.fillStyle = on ? CAP.hi : "#FFFFFF"; ctx.fillText(w, -ws[i] / 2, 0); });
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  let a = 0; c.words.forEach((w, i) => { if (t >= w.s) a = i; });
  const lt = t - c.words[a].s; captionText(c.words.map((w) => w.txt), a, 540, CAP.y, seg(lt, 0, 0.12));
}
