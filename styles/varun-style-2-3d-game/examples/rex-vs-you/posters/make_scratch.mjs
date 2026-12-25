// Hand-designed clickbait thumbnails for the T. rex video, built from scratch on dramatic hero stills (review/p/t2.00.jpg = roar close-up, t7.00.jpg = rex chasing a runner).
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const P = process.cwd(), OUT = 'C:/Users/varun/AppData/Local/Temp/animated-video-skill/rex-vs-you/renders', TD = path.join(P, 'scratch'); fs.mkdirSync(TD, { recursive: true });
const L = (f) => pathToFileURL(path.resolve(f)).href, ROAR = L('review/p/t2.00.jpg'), CHASE = L('review/p/t7.00.jpg'), LOGO = L('brand/the-yoda-labs-logo-square.png');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
const base = `html,body{margin:0}body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#12063A;font-family:'Arial Black',Impact,sans-serif}
.i{position:absolute;inset:0;background-repeat:no-repeat}.o{position:absolute}
.T{position:absolute;left:0;right:0;text-align:center;font-weight:900;text-transform:uppercase;white-space:nowrap;-webkit-text-stroke:16px #1A0850;paint-order:stroke fill;filter:drop-shadow(0 10px 0 #1A0850);line-height:1}
.logo{position:absolute;left:50%;transform:translateX(-50%);width:210px;filter:drop-shadow(0 8px 0 rgba(26,8,80,.9))}
.hz{position:absolute;left:-40px;right:-40px;height:70px;background:repeating-linear-gradient(135deg,#FFE14D 0 40px,#1A0850 40px 80px);transform:rotate(-3deg);box-shadow:0 8px 0 #1A0850}`;
const pages = {
  // A: roar close-up, head shifted up into the middle band, giant "12 MPH?!" under it
  A: `<style>${base}
.i{background:url(${CHASE}) -344px -604px/1836px 3264px;filter:saturate(1.4) contrast(1.12)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,rgba(255,60,60,.0) 30%,rgba(26,6,70,.7) 100%),repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,225,80,0) 0 6deg,rgba(255,225,80,.22) 6deg 12deg);mix-blend-mode:normal}
.badge{left:50px;top:360px;width:330px;transform:rotate(-8deg);background:#E8173B;border:10px solid #fff;border-radius:30px;box-shadow:0 10px 0 #1A0850;color:#fff;font-size:64px;line-height:1.1;text-align:center;padding:16px 10px}
.arr{left:300px;top:520px;width:300px;height:200px;filter:drop-shadow(0 8px 0 #1A0850)}</style>
<div class=i></div><div class=fx></div>
<div class=o style="left:0;right:0;top:300px"><div class=badge style="position:absolute;left:50px;top:70px;width:330px;transform:rotate(-8deg);background:#E8173B;border:10px solid #fff;border-radius:30px;box-shadow:0 10px 0 #1A0850;color:#fff;font-size:62px;line-height:1.1;text-align:center;padding:14px 10px">T. REX<br>TOP SPEED</div></div>
<div class=T style="top:1010px;font-size:130px;color:#fff">ONLY</div><div class=T style="top:1100px;font-size:300px;color:#FFE14D;-webkit-text-stroke:22px #1A0850"><span id=big style="display:inline-block">12 MPH?!</span></div>
<div class=hz style="top:1500px"></div><img class=logo style="top:1590px" src="${LOGO}">
<script>const d=document.getElementById('big');let s=300;while(d.offsetWidth>980&&s>80){s-=6;d.parentNode.style.fontSize=s+'px'}</script>`,
  // B: the chase, giant RUN!! up top, red alert tag across the centre band
  B: `<style>${base}
.i{background:url(${CHASE}) 0 0/1080px 1920px;filter:saturate(1.4) contrast(1.12)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 40%,rgba(30,0,40,.7) 100%)}
.sp{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 60%,rgba(255,255,255,0) 0 5deg,rgba(255,255,255,.16) 5deg 7deg);}
.tag{position:absolute;left:-30px;right:-30px;top:1150px;height:150px;background:#E8173B;transform:rotate(-3deg);border:8px solid #fff;box-shadow:0 12px 0 #1A0850;display:flex;align-items:center;justify-content:center;color:#fff;font-size:72px;letter-spacing:1px;-webkit-text-stroke:0}</style>
<div class=i></div><div class=fx></div><div class=sp></div>
<div class=T style="top:330px;font-size:330px;color:#E8173B;-webkit-text-stroke:26px #fff;transform:rotate(-5deg);filter:drop-shadow(0 14px 0 #1A0850)">RUN!!</div>
<div class=tag>CAN YOU OUTRUN IT?</div>
<img class=logo style="top:1450px" src="${LOGO}">`,
  // C: callouts: "THIS IS YOU" and the rex's 12 MPH, zoom on the chase
  C: `<style>${base}
.i{background:url(${CHASE}) -300px -420px/1480px 2640px;filter:saturate(1.45) contrast(1.12)}
.fx{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 35%,rgba(20,0,60,.65) 100%)}
.c{position:absolute;padding:10px 30px;border-radius:26px;border:8px solid #fff;box-shadow:0 10px 0 #1A0850;color:#fff;font-size:78px;line-height:1.1;white-space:nowrap;text-align:center}
svg{position:absolute;filter:drop-shadow(0 8px 0 #1A0850)}</style>
<div class=i></div><div class=fx></div>
<div class=c style="left:20px;top:390px;background:#E8173B;transform:rotate(-5deg)">T. REX<br><span style="font-size:110px;color:#FFE14D">12 MPH</span></div>
<div class=c style="right:10px;top:290px;background:#16B85A;transform:rotate(4deg);font-size:62px">THIS IS YOU<br><span style="font-size:46px">(IF YOU SPRINT)</span></div>
<svg style="left:790px;top:560px;width:150px;height:220px" viewBox="0 0 100 150"><path d="M35 5 H65 V90 H90 L50 145 L10 90 H35 Z" fill="#16B85A" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>
<div class=T style="top:1150px;font-size:150px;color:#fff;transform:rotate(-2deg)">WHO WINS?</div>
<img class=logo style="top:1450px" src="${LOGO}">`,
};
Object.entries(pages).forEach(([k, h], i) => {
  const html = path.join(TD, `scratch_${k}.html`); fs.writeFileSync(html, `<!doctype html><meta charset=utf-8>${h}`);
  const png = path.join(OUT, `scratch_${i + 1}.png`);
  spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1080,1920', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' });
  const b = png.replace(/\.png$/, '');
  console.log(fs.existsSync(png) ? 'made ' + png : 'FAILED ' + png);
});
