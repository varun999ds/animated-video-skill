// VarunStyle2-3DGame POSTER THUMBNAILS: a variety of from-scratch clickbait layouts on dramatic hero stills.
// usage: node make_posters.mjs <spec.json>
// spec = { "out": "<renders dir>", "logo": "<logo png>", "stills": { "chase": "<jpg>", "roar": "<jpg>" },
//          "items": [ { "tpl": "sticker", "still": "chase", "zoom": 1.7, "fx": 0.5, "fy": 0.5, ...template words } ] }
// Each item -> <out>/poster_N.png (1080x1920, 9:16 only). Keep the hook inside the safe centre (y 656-1264).
// Templates and their fields:
//   sticker  { top, big, tag }              giant yellow number, red sticker, hazard tape
//   alarm    { big, banner }                huge tilted red word, banner across the middle, light rays
//   callout  { tagA, tagAbig, tagB, tagBsub, mid }   two coloured tags, arrow, headline
//   breaking { label, headline, sub }       news "BREAKING" bar + headline box
//   warning  { sign, big, sub }             hazard triangle with "!" + big warning words
//   question { q, big, sub }                giant ? behind a two-line hook
//   cinema   { pre, title, tagline }        movie-poster title card, letterbox bars
//   stat     { num, unit, vs }              one huge number with unit and a "vs" strip
//   glitch { head, big, lines } · ruler { marks, big, sub } · notify { app, title, text, big, sub }
//   masthead { mast, strap, big, sub, stamp } · postcard { stamp, big1, big2, sub }
import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const OUT = path.resolve(spec.out), TD = path.join(OUT, '_poster_html');
const OLD = path.join(os.homedir(), 'animated-video-skill').toLowerCase() + path.sep;   // owner rule: never save or delete there
if ((path.resolve(OUT) + path.sep).toLowerCase().startsWith(OLD)) { console.error('REFUSED: ' + OUT + ' is inside ' + OLD + ' (copy the project to the temp projects folder, scripts/projects.sh)'); process.exit(2); }
fs.mkdirSync(TD, { recursive: true });
const L = (f) => pathToFileURL(path.resolve(f)).href, LOGO = L(spec.logo);
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const base = `html,body{margin:0}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#12063A;font-family:'Arial Black',Impact,sans-serif}
.i{position:absolute;inset:0}.o{position:absolute}
.T{position:absolute;left:0;right:0;text-align:center;font-weight:900;text-transform:uppercase;white-space:nowrap;-webkit-text-stroke:16px #1A0850;paint-order:stroke fill;filter:drop-shadow(0 10px 0 #1A0850);line-height:1}
.logo{position:absolute;left:50%;transform:translateX(-50%);width:210px;filter:drop-shadow(0 8px 0 rgba(26,8,80,.9))}
.hz{position:absolute;left:-40px;right:-40px;height:70px;background:repeating-linear-gradient(135deg,#FFE14D 0 40px,#1A0850 40px 80px);transform:rotate(-3deg);box-shadow:0 8px 0 #1A0850}
.tag{position:absolute;padding:12px 30px;border-radius:26px;border:8px solid #fff;box-shadow:0 10px 0 #1A0850;color:#fff;line-height:1.1;white-space:nowrap;text-align:center}
.fit{display:inline-block}`;
// zoomed background on a still: zoom z, focus point (fx,fy as 0..1 of the still) sits at the middle of the frame, clamped so no edge shows
const bg = (img, z = 1, fx = 0.5, fy = 0.5, sat = 1.45, ay = 0.5) => { const W = 1080 * z, H = 1920 * z, x = Math.max(1080 - W, Math.min(0, 540 - fx * W)), y = Math.max(1920 - H, Math.min(0, ay * 1920 - fy * H)); return `.i{background:url(${img}) ${x}px ${y}px/${W}px ${H}px no-repeat;filter:saturate(${sat}) contrast(1.12)}`; };
const fit = (id, w, max) => `<script>(()=>{const d=document.getElementById('${id}');let s=${max};d.parentNode.style.fontSize=s+'px';while(d.offsetWidth>${w}&&s>50){s-=6;d.parentNode.style.fontSize=s+'px'}})()</script>`;
const T = {
  sticker: (c, im) => `<style>${base}${bg(im, c.zoom || 1.7, c.fx ?? .5, c.fy ?? .45, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,rgba(255,60,60,0) 30%,rgba(26,6,70,.7) 100%),repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,225,80,0) 0 6deg,rgba(255,225,80,.22) 6deg 12deg)}</style>
<div class=i></div><div class=fx></div>
<div class=tag style="left:50px;top:370px;background:#E8173B;transform:rotate(-8deg);font-size:62px">${c.tag}</div>
<div class=T style="top:1010px;font-size:130px;color:#fff">${c.top || ''}</div><div class=T style="top:1100px;color:#FFE14D;-webkit-text-stroke:22px #1A0850"><span id=b class=fit>${c.big}</span></div>
<div class=hz style="top:1500px"></div><img class=logo style="top:1590px" src="${LOGO}">${fit('b', 980, 300)}`,
  alarm: (c, im) => `<style>${base}${bg(im, c.zoom || 1, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 40%,rgba(30,0,40,.7) 100%)}.sp{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 60%,rgba(255,255,255,0) 0 5deg,rgba(255,255,255,.16) 5deg 7deg)}</style>
<div class=i></div><div class=fx></div><div class=sp></div>
<div class=T style="top:330px;color:#E8173B;-webkit-text-stroke:26px #fff;transform:rotate(-5deg);filter:drop-shadow(0 14px 0 #1A0850)"><span id=b class=fit>${c.big}</span></div>
<div class=tag style="left:-30px;right:-30px;top:1150px;height:150px;border-radius:0;background:#E8173B;transform:rotate(-3deg);display:flex;align-items:center;justify-content:center;font-size:72px">${c.banner}</div>
<img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 330)}`,
  callout: (c, im) => `<style>${base}${bg(im, c.zoom || 1.4, c.fx ?? .45, c.fy ?? .5, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 35%,rgba(20,0,60,.65) 100%)}svg{position:absolute;filter:drop-shadow(0 8px 0 #1A0850)}</style>
<div class=i></div><div class=fx></div>
<div class=tag style="left:20px;top:390px;background:#E8173B;transform:rotate(-5deg);font-size:78px">${c.tagA}<br><span style="font-size:110px;color:#FFE14D">${c.tagAbig}</span></div>
<div class=tag style="right:10px;top:290px;background:#16B85A;transform:rotate(4deg);font-size:62px">${c.tagB}<br><span style="font-size:46px">${c.tagBsub || ''}</span></div>
<svg style="left:790px;top:560px;width:150px;height:220px" viewBox="0 0 100 150"><path d="M35 5 H65 V90 H90 L50 145 L10 90 H35 Z" fill="#16B85A" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>
<div class=T style="top:1150px;color:#fff;transform:rotate(-2deg)"><span id=b class=fit>${c.mid}</span></div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 150)}`,
  breaking: (c, im) => `<style>${base}${bg(im, c.zoom || 1.2, c.fx ?? .5, c.fy ?? .5, 1.35, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,40,.55),rgba(0,0,0,0) 25%,rgba(0,0,0,0) 55%,rgba(0,0,40,.75))}
.lab{position:absolute;left:0;top:300px;background:#E8173B;color:#fff;font-size:70px;padding:14px 50px 14px 40px;border-radius:0 18px 18px 0;box-shadow:0 10px 0 #1A0850;letter-spacing:3px}
.hd{position:absolute;left:30px;right:30px;top:760px;background:#fff;border:10px solid #1A0850;box-shadow:0 14px 0 #E8173B;padding:30px 24px;text-align:center;color:#12063A;font-weight:900;text-transform:uppercase;line-height:1.02;transform:rotate(-1.5deg)}
.sub{position:absolute;left:0;right:0;top:1130px;text-align:center}.sub span{display:inline-block;background:#FFE14D;color:#1A0850;font-size:60px;padding:10px 30px;box-shadow:0 8px 0 #1A0850;transform:rotate(1.5deg)}</style>
<div class=i></div><div class=fx></div><div class=lab>● ${c.label || 'BREAKING'}</div>
<div class=hd><span id=b class=fit>${c.headline}</span></div><div class=sub><span>${c.sub || ''}</span></div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 920, 170)}`,
  warning: (c, im) => `<style>${base}${bg(im, c.zoom || 1.3, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 30%,rgba(60,0,10,.7) 100%)}
.tri{position:absolute;left:340px;top:270px;width:400px;height:360px;background:#FFE14D;clip-path:polygon(50% 0,100% 100%,0 100%);filter:drop-shadow(0 10px 0 #1A0850)}
.tri b{position:absolute;left:0;right:0;top:110px;text-align:center;font-size:230px;color:#1A0850;line-height:1}</style>
<div class=i></div><div class=fx></div><div class=tri><b>!</b></div>
<div class=hz style="top:240px;height:34px;opacity:.9"></div>
<div class=T style="top:760px;color:#FFE14D;-webkit-text-stroke:22px #1A0850;transform:rotate(-3deg)"><span id=b class=fit>${c.big}</span></div>
<div class=tag style="left:60px;right:60px;top:1100px;background:#E8173B;font-size:60px;transform:rotate(1.5deg)">${c.sub || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 260)}`,
  question: (c, im) => `<style>${base}${bg(im, c.zoom || 1.3, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 30%,rgba(30,0,80,.7) 100%)}
.q{position:absolute;left:0;right:0;top:200px;text-align:center;font-size:1100px;line-height:1;color:rgba(255,225,77,.88);-webkit-text-stroke:20px #1A0850;paint-order:stroke fill;filter:drop-shadow(0 14px 0 #1A0850);transform:rotate(8deg)}</style>
<div class=i></div><div class=fx></div><div class=q>${c.q || '?'}</div>
<div class=T style="top:800px;color:#fff;-webkit-text-stroke:22px #1A0850"><span id=b class=fit>${c.big}</span></div>
<div class=tag style="left:140px;right:140px;top:1130px;background:linear-gradient(90deg,#E8176B,#FF8A1F);font-size:60px;transform:rotate(-2deg)">${c.sub || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 230)}`,
  cinema: (c, im) => `<style>${base}${bg(im, c.zoom || 1.15, c.fx ?? .5, c.fy ?? .5, 1.3, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.85),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.88) 85%)}
.pre{position:absolute;left:0;right:0;top:700px;text-align:center;color:#fff;font-size:46px;letter-spacing:14px}.tg{position:absolute;left:0;right:0;top:1160px;text-align:center;color:#FFE14D;font-size:50px;letter-spacing:6px}</style>
<div class=i></div><div class=fx></div><div class=pre>${c.pre || ''}</div>
<div class=T style="top:780px;color:#fff;-webkit-text-stroke:14px #1A0850;filter:drop-shadow(0 0 40px rgba(255,120,0,.9))"><span id=b class=fit>${c.title}</span></div><div class=tg>${c.tagline || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 980, 240)}`,
  stat: (c, im) => `<style>${base}${bg(im, c.zoom || 1.5, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .5)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 30%,rgba(10,0,50,.72) 100%),repeating-conic-gradient(from 0deg at 50% 55%,rgba(255,255,255,0) 0 8deg,rgba(255,255,255,.12) 8deg 14deg)}</style>
<div class=i></div><div class=fx></div>
<div class=T style="top:700px;color:#FFE14D;-webkit-text-stroke:28px #1A0850;transform:rotate(-4deg)"><span id=b class=fit>${c.num}</span></div>
<div class=T style="top:1010px;font-size:120px;color:#fff;transform:rotate(-2deg)">${c.unit || ''}</div>
<div class=tag style="left:100px;right:100px;top:1190px;background:#16B85A;font-size:58px;transform:rotate(2deg)">${c.vs || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 380)}`,
  // ── space / story layouts ──
  // glitch   { head, big, lines: [..] }   red "data lost" terminal with an RGB-split headline
  glitch: (c, im) => `<style>${base}${bg(im, c.zoom || 1.2, c.fx ?? .5, c.fy ?? .5, 1.2, c.ay ?? .3)}
.fx{position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(0,0,0,.28) 0 4px,rgba(0,0,0,0) 4px 10px),radial-gradient(ellipse at 50% 32%,rgba(0,0,0,0) 30%,rgba(25,0,8,.88) 100%)}
.br{position:absolute;left:34px;top:230px;right:34px;bottom:240px;border:8px solid #FF2D45;border-radius:26px;box-shadow:0 0 40px #FF2D45,inset 0 0 40px rgba(255,45,69,.5)}
.hd{position:absolute;left:0;right:0;top:668px;text-align:center}.hd span{background:#FF2D45;color:#fff;font-size:58px;padding:8px 28px;letter-spacing:4px}
.G{position:absolute;left:0;right:0;top:770px;text-align:center;text-transform:uppercase;color:#fff;white-space:nowrap;line-height:1;text-shadow:-12px 0 0 #00E5FF,12px 0 0 #FF2D45,0 12px 0 #12000A}
.tm{position:absolute;left:80px;right:80px;top:1040px;background:rgba(5,0,12,.9);border:5px solid #38E070;border-radius:18px;padding:22px 34px;font:700 46px Consolas,monospace;color:#38E070;line-height:1.5}.tm div:last-child{color:#FFE14D}</style>
<div class=i></div><div class=fx></div><div class=br></div><div class=hd><span>${c.head || ''}</span></div><div class=G><span id=b class=fit>${c.big}</span></div>
<div class=tm>${(c.lines || []).map((l) => '<div>&gt; ' + l + '</div>').join('')}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 940, 210)}`,
  // ruler    { marks: [[label, value]], big, sub }   vertical distance scale beside the hero
  ruler: (c, im) => `<style>${base}${bg(im, c.zoom || 1.2, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .35)}
.fx{position:absolute;inset:0;background:linear-gradient(90deg,rgba(2,0,30,.85),rgba(0,0,0,0) 55%),linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(2,0,30,.75) 75%)}
.ln{position:absolute;left:80px;top:300px;height:480px;width:16px;border-radius:8px;background:linear-gradient(180deg,#FF2D7A,#FFE14D,#18E0FF)}
.mk{position:absolute;left:60px;display:flex;align-items:center;gap:26px;color:#fff;white-space:nowrap}.mk i{width:40px;height:40px;border-radius:50%;background:#fff;border:8px solid #1A0850}
.mk b{font-size:70px;color:#FFE14D;-webkit-text-stroke:10px #1A0850;paint-order:stroke fill}.mk span{font-size:34px;letter-spacing:3px}</style>
<div class=i></div><div class=fx></div><div class=ln></div>
${(c.marks || []).map((k, i, a) => '<div class=mk style="top:' + (260 + i * (440 / Math.max(1, a.length - 1))) + 'px"><i></i><div><b>' + k[1] + '</b><br><span>' + k[0] + '</span></div></div>').join('')}
<div class=T style="top:880px;color:#FFE14D;-webkit-text-stroke:24px #1A0850;transform:rotate(-4deg)"><span id=b class=fit>${c.big}</span></div>
<div class=tag style="left:80px;right:80px;top:1130px;background:#E8176B;font-size:62px;transform:rotate(-2deg)">${c.sub || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 240)}`,
  // notify   { app, title, text, big, sub }   phone-notification card over the hero
  notify: (c, im) => `<style>${base}${bg(im, c.zoom || 1.2, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .3)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,rgba(0,0,0,0) 35%,rgba(5,0,40,.82) 100%)}
.nt{position:absolute;left:60px;right:60px;top:668px;background:rgba(255,255,255,.96);border-radius:48px;padding:28px 36px;box-shadow:0 24px 60px rgba(0,0,0,.6);color:#12063A;font-family:Arial,sans-serif}
.nt .a{display:flex;align-items:center;gap:18px;font-size:34px;color:#5A5A78;font-weight:700}.nt .a i{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#7B4DFF,#18B7E8)}.nt .a em{margin-left:auto;margin-right:50px;font-style:normal}
.nt h3{font-size:50px;font-weight:900;margin:14px 0 0}.nt p{font-size:42px;margin:8px 0 0}
.dot{position:absolute;right:24px;top:610px;width:100px;height:100px;border-radius:50%;background:#E8173B;border:8px solid #fff;color:#fff;font-size:56px;text-align:center;line-height:100px}</style>
<div class=i></div><div class=fx></div><div class=nt><div class=a><i></i>${c.app || ''}<em>now</em></div><h3>${c.title || ''}</h3><p>${c.text || ''}</p></div><div class=dot>1</div>
<div class=T style="top:985px;color:#FFE14D;-webkit-text-stroke:22px #1A0850;transform:rotate(-3deg)"><span id=b class=fit>${c.big}</span></div>
<div class=T style="top:1170px;font-size:68px;color:#fff">${c.sub || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('b', 1000, 180)}`,
  // masthead { mast, strap, big, sub, stamp }   magazine cover: giant masthead, cover line, round stamp
  masthead: (c, im) => `<style>${base}${bg(im, c.zoom || 1.15, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .38)}
.fx{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,20,.6),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 48%,rgba(0,0,20,.85) 68%)}
.fr{position:absolute;inset:26px;border:6px solid #fff}
.ms{position:absolute;left:0;right:0;top:230px;text-align:center;color:#FF2D45;-webkit-text-stroke:14px #fff;paint-order:stroke fill;font-family:Impact,sans-serif;line-height:1;white-space:nowrap}
.sp{position:absolute;left:0;right:0;top:530px;text-align:center;color:#fff;font-size:34px;letter-spacing:10px;text-shadow:0 4px 0 #1A0850}
.cv{position:absolute;left:70px;right:70px;top:920px;text-align:center;color:#fff;font-family:Impact,sans-serif;text-transform:uppercase;line-height:1.02;white-space:nowrap;text-shadow:0 8px 0 #1A0850}
.sb{position:absolute;left:0;right:0;top:1150px;text-align:center}.sb span{background:#FFE14D;color:#1A0850;font-size:56px;padding:10px 30px}
.st{position:absolute;right:50px;top:660px;width:230px;height:230px;border-radius:50%;background:#FFE14D;color:#1A0850;border:8px dashed #1A0850;box-shadow:0 0 0 12px #FFE14D;display:flex;align-items:center;justify-content:center;text-align:center;font-size:50px;line-height:1.05;transform:rotate(12deg)}</style>
<div class=i></div><div class=fx></div><div class=fr></div><div class=ms><span id=m class=fit>${c.mast}</span></div><div class=sp>${c.strap || ''}</div><div class=st>${c.stamp || ''}</div>
<div class=cv><span id=b class=fit>${c.big}</span></div><div class=sb><span>${c.sub || ''}</span></div><img class=logo style="top:1450px" src="${LOGO}">${fit('m', 940, 300)}${fit('b', 920, 200)}`,
  // postcard { stamp, big1, big2, sub }   airmail card: "a message to ...?"
  postcard: (c, im) => `<style>${base}${bg(im, c.zoom || 1.15, c.fx ?? .5, c.fy ?? .5, 1.45, c.ay ?? .27)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 28%,rgba(0,0,0,0) 35%,rgba(20,0,50,.8) 100%)}
.cd{position:absolute;left:36px;right:36px;top:700px;height:540px;padding:22px;box-sizing:border-box;background:repeating-linear-gradient(135deg,#E8173B 0 46px,#fff 46px 92px,#1D5BFF 92px 138px,#fff 138px 184px);transform:rotate(-3deg);box-shadow:0 26px 50px rgba(0,0,0,.65)}
.in{position:relative;height:100%;background:#FFF6DC;color:#12063A;text-align:center}
.l{position:absolute;left:0;right:0;text-transform:uppercase;white-space:nowrap;line-height:1}
.su{position:absolute;left:0;right:0;bottom:36px;font-size:44px;color:#E8173B}
.st{position:absolute;right:44px;top:566px;padding:16px 26px;border:10px solid #fff;background:#16B85A;color:#fff;font-size:48px;text-align:center;line-height:1.05;transform:rotate(10deg);box-shadow:0 12px 0 #1A0850}</style>
<div class=i></div><div class=fx></div><div class=cd><div class=in><div class=l style="top:60px;font-size:120px"><span id=a class=fit>${c.big1}</span></div><div class=l style="top:210px;font-size:210px;color:#E8173B"><span id=b class=fit>${c.big2}</span></div><div class=su>${c.sub || ''}</div></div></div><div class=st>${c.stamp || ''}</div><img class=logo style="top:1450px" src="${LOGO}">${fit('a', 880, 120)}${fit('b', 880, 230)}`,
};
spec.items.forEach((it, i) => {
  const im = L(spec.stills[it.still]), html = path.join(TD, `poster_${i + 1}.html`); fs.writeFileSync(html, `<!doctype html><meta charset=utf-8>${T[it.tpl](it, im)}`);
  const png = path.join(OUT, `poster_${i + 1}.png`), b = png.replace(/\.png$/, '');
  spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1080,1920', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' });
  console.log(fs.existsSync(png) ? `made ${it.tpl} ${png}` : `FAILED ${png}`);
});
