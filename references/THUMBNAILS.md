# Thumbnails: the default look (owner approved 2026-11-28)

`scripts/make_thumbs.mjs` (run by `make_video.sh` and `finish.sh`) makes 5 designs, `renders/thumbnail_1..5.png`, 1080x1920 (9:16) only: no 16:9 or
4:5 versions (owner rule). **Default: draw them for the video in
`<project>/thumb/art.js`.** Without that file the maker falls back to layouts built from video frames, and says so.

## The look
- ONE huge subject that fills most of the picture (a tall subject bleeds off the bottom). One idea per design.
- Headline of 2-4 words, heavy outline, white + yellow, at the top. Curiosity yes,
  false claims never; a debated claim is worded as a question.
- Bright flat background, a different colour world per design. Logo on its dark tile bottom-left (added automatically).
- NO emojis, arrows, red rings, badges, "WAIT..." bars or small pictures floating in empty space (the owner rejected these).
- Five different ideas, e.g. the thing itself up close, the hidden cause, a two-way comparison, an analogy, a person reacting.

## script.json
`"thumb": { "hooks": [5 x "LINE ONE|LINE TWO"], "frames": [5 times],
"focus": [5 x [x, y]] }`. Lines break only at `|`. `frames` / `focus` feed the fallback layouts and `T.frame`.
`badge`, `emoji` and `kicker` in older projects are ignored.

## thumb/art.js
An ES module. `export function setup(T)` (optional) and `export default [d1, d2, d3, d4, d5]`; each `d(T)` paints the whole
picture on `T.ctx` (size `T.W` x `T.H` = 1080 x 1920).

| helper | does |
|---|---|
| `T.fill(c)`, `T.vertical([[0,c],[1,c]])`, `T.grad(x0,y0,x1,y1,stops)` | backgrounds |
| `T.glow(x,y,r,'#RRGGBB',a)`, `T.rays(x,y,a)`, `T.stripes()`, `T.tiles()` | light and texture |
| `T.at(x,y,scale,rot,fn)` | place a drawing |
| `T.head(T.lines(colors, sizeFactors), x, y, maxW, size, {rot, maxH})` | the headline, centred on (x, y), shrunk to fit |
| `T.frame(i, x,y,w,h, zoom, px, py)` | video frame i, subject (`focus`) near (px, py) of the box |

Draw the subject with the project's own components where it has them (`import * as K from '../src/core/kit.js'`; call its
`setCtx(T.ctx)` in `setup`), then add what a thumbnail needs: shading, a thick ink outline, bigger details than in the video.
3D styles and library films: draw 2D art with the canvas, or use a captured hero still through `T.frame`.
Working example (shape to copy, not pictures to reuse): `templates/thumbs/example-inside-out/art.js` with `thumb.json`.

Rules: no network, no AI-generated or downloaded images, original art only. Import with relative paths; no `import()`.
Layout: headline about y 300-620, key subject y 650-1550 (profile grids crop top and bottom); logo corner bottom-left.

## Check
`node SKILL/scripts/make_thumbs.mjs <project>` must print `thumbnail art: thumb/art.js drew 5 of 5` (a `WARN` names the
design and the error). `bash SKILL/scripts/review.sh <project> --final`, then LOOK at `review/thumbs.jpg` and one or two at
full size: nothing overlapping, subject readable when small. Re-run alone after a build with `KEEP_BG=1` (the video is
watermarked by then), then `export.sh`.
