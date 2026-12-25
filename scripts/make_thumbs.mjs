// Offline thumbnails: ALWAYS 5 different designs, 1080x1920 (9:16) only
// (no network, local headless Chrome + ffmpeg). The look and the art file are described in references/THUMBNAILS.md.
//   node make_thumbs.mjs <project-folder>
// Art: <project>/thumb/art.js draws the five designs for this video (the default). Without it, frame layouts are used.
// script.json: "title"; "thumb": { "hooks": [5 x "LINE ONE|LINE TWO"],
//   "frames": [5 times in s], "focus": [5 x [x, y]] (subject centre in that frame, default [540, 860]) }
// Uses a brand/*square*.png logo if present. Output: renders/thumbnail_1..5.png (+ thumb/ working files).
import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL, fileURLToPath } from 'node:url';
const P = path.resolve(process.argv[2] || '.'), J = JSON.parse(fs.readFileSync(path.join(P, 'script.json'), 'utf8')), name = path.basename(P);
const OLD = path.join(os.homedir(), 'animated-video-skill').toLowerCase() + path.sep;   // owner rule: never save or delete there
if ((path.resolve(P) + path.sep).toLowerCase().startsWith(OLD)) { console.error('REFUSED: ' + P + ' is inside ' + OLD + ' (copy the project to the temp projects folder, scripts/projects.sh)'); process.exit(2); }
const T = J.thumb || {}, TD = path.join(P, 'thumb'); fs.mkdirSync(TD, { recursive: true }); fs.mkdirSync(path.join(P, 'renders'), { recursive: true });
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), LOOK = path.join(SKILL, 'templates', 'thumbs');
const mp4 = path.join(P, 'renders', name + '.mp4'); if (!fs.existsSync(mp4)) { console.error('render the video first: ' + mp4); process.exit(1); }
const dur = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).stdout.toString()) || 30;
const HOT = T.hot || null;   // older projects: thumb.hot[i] may hold frame / hook / focus
const N = 5, AUTO = [.07, .24, .42, .62, .82].map((k) => +(k * dur).toFixed(2));
const frames = AUTO.map((a, i) => HOT?.[i]?.frame ?? T.frames?.[i] ?? a);
const clean = (s) => String(s).replace(/\s*\|\s*/g, '|').toUpperCase();
const title = clean(J.title || name.replace(/-/g, ' '));
const SPARE = [title, 'WAIT...|WHAT?!', 'THE REAL|REASON', 'LOOK|CLOSER', 'HOW IS THIS|POSSIBLE?'];       // neutral fallbacks: no claims
const split = (s) => clean(s).split('|').slice(0, 3);   // one entry per headline line, broken only where the script says
const hooks = SPARE.map((d, i) => split(HOT?.[i]?.hook ?? T.hooks?.[i] ?? d));
if ((T.hooks || []).length < N || (T.frames || []).length < N) console.log(`WARN: give ${N} thumb.hooks and ${N} thumb.frames in script.json (missing ones are generic)`);
const bd = path.join(P, 'brand');
const logoName = fs.existsSync(bd) ? fs.readdirSync(bd).find((f) => f.toLowerCase().includes('square') && f.toLowerCase().endsWith('.png')) : null;
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && fs.existsSync(p));
if (!CHROME) { console.error('Chrome not found (set CHROME=...)'); process.exit(1); }
const L = (u) => pathToFileURL(u).href;

// ---- clean frames of the video (backgrounds for the frame layouts, and available to art.js) ----
frames.forEach((t, i) => {
  const bg = path.join(TD, `bg${i + 1}.png`); if (process.env.KEEP_BG && fs.existsSync(bg)) return;   // KEEP_BG=1 re-uses them (use after the watermark was applied)
  // preferred: a CLEAN frame without baked-in captions (page flag ?nocap=1 via QS); fallback: a frame of the MP4
  const cdir = path.join(TD, 'clean'); const r = fs.existsSync(path.join(P, 'tools/capture.mjs')) ? spawnSync('node', ['tools/capture.mjs', 'frames', path.join('thumb', 'clean'), String(t)], { cwd: P, env: { ...process.env, QS: '&nocap=1' } }) : { status: 1 };
  const cf = fs.existsSync(cdir) ? fs.readdirSync(cdir).find((f) => f === `t${(+t).toFixed(2)}.jpg`) : null;
  if (r.status === 0 && cf) fs.copyFileSync(path.join(cdir, cf), bg); else spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', mp4, '-frames:v', '1', bg]);
});

// ---- render ----
const artFile = path.join(TD, 'art.js'), art = fs.existsSync(artFile) ? L(artFile) : null;   // a static import: import() stalls headless Chrome
const focus = frames.map((_, i) => T.focus?.[i] ?? HOT?.[i]?.focus?.slice(0, 2) ?? [540, 860]);
const base = { font: L(path.join(LOOK, 'Inter-Black.otf')), logo: logoName ? L(path.join(bd, logoName)) : null, focus, bg: frames.map((_, i) => L(path.join(TD, `bg${i + 1}.png`))) };
const flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=8000'];
const out = [], problems = new Set(); let drawn = 0;
for (let i = 0; i < N; i++) {
  const w = 1080, h = 1920, tag = `${i + 1}`;
  const html = path.join(TD, `thumb${tag}.html`), png = path.join(P, 'renders', `thumbnail_${tag}.png`), raw = path.join(TD, '_raw.png');
  const cfg = JSON.stringify({ ...base, d: i + 1, hook: hooks[i] }).replace(/</g, '\\u003c');
  const write = (withArt) => fs.writeFileSync(html, `<!doctype html><meta charset=utf-8><title>loading</title><style>html,body{margin:0;overflow:hidden;background:#000}canvas{display:block}</style><canvas id=cv></canvas><script type=module>import { run } from ${JSON.stringify(L(path.join(LOOK, 'engine.js')))}; ${withArt ? `import * as art from ${JSON.stringify(art)}; ` : ''}run(${cfg}${withArt ? ', art' : ''});</script>`);
  write(!!art);
  if (art) {   // does art.js draw this one? if it cannot even load, the page is rebuilt without it
    const r = spawnSync(CHROME, [...flags, '--enable-logging=stderr', '--dump-dom', L(html)], { encoding: 'utf8' });
    const state = ((r.stdout || '').match(/<title>([^<]*)<\/title>/) || [])[1] || 'unknown';
    if (state === 'art') drawn++;
    else {
      const why = ((r.stderr || '').split('\n').find((l) => /CONSOLE.*(Error|Uncaught)/.test(l)) || '').replace(/^.*CONSOLE[^"]*"/, '').split('", source:')[0].trim();
      problems.add(`design ${i + 1}: ${state === 'frames' ? 'it has no drawing for this design' : state === 'loading' ? 'did not load ' + why : state}`);
      if (state !== 'frames') write(false);
    }
  }
  fs.rmSync(png, { force: true }); fs.rmSync(raw, { force: true });
  // headless Chrome keeps part of the window height for itself, so shoot a taller window and crop
  spawnSync(CHROME, [...flags, `--window-size=${w},${h + 200}`, `--screenshot=${raw}`, L(html)], { stdio: 'ignore' });
  if (fs.existsSync(raw)) spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', `crop=${w}:${h}:0:0`, '-frames:v', '1', '-update', '1', png]);
  fs.rmSync(raw, { force: true });
  out.push(png);
}
out.forEach((o) => console.log(fs.existsSync(o) ? 'thumbnail: ' + o : 'FAILED: ' + o));
if (!art) console.log('WARN: thumbnails use the video-frame layouts: no thumb/art.js (draw one for this video, references/THUMBNAILS.md)');
else { console.log(`thumbnail art: thumb/art.js drew ${drawn} of ${N}`); problems.forEach((p) => console.log('WARN: thumb/art.js ' + p + ' (frame layout used)')); }
