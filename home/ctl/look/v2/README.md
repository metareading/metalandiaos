# _look/v2 · the shared dust engine (26.12.2026, MET-2667)
Load `../../_look/v2/dust.js` by relative address, once (`window.DustV2` already there → skip). v1 stays for Mettamer; both may live on one page.

**Change in your sketch's code**
- wheel: `DustV2(canvas, {maxDpr: 2, nearZ: .5, wide: 40})`. `wide` = grains from 40 px on are soft light and are not dimmed.
- heart: `c.solid` → `c.dense` (0..1). `c.cover` now takes away what is behind it and paints nothing, so it works on any ground.
- attentiometer: `c.solid` → `c.hide` (world units). The old name `solid` throws an error, because it had two meanings.

**Engine** `D = DustV2(canvas, {maxDpr, nearZ, wide, tones})` → null without WebGL2: then make your still picture.
- `tones` = four colours from ember to white, `#rrggbb` or [r,g,b] 0..1; later `D.tones(list)`, null = today's gold. `DustV2.tint(x, tones)` → [r,g,b] for a 2D picture.
- `D.camera({eye, at, fov, roll, shift: [x,y]})` · `D.project([x,y,z], model)` → {x, y, scale, behind} css px · `D.model({at, rx, ry, rz, scale})` · `D.mul(a, b)`
- `D.draw(seconds)` · `D.resize()` · `D.lost` (true → build a new one on a new canvas) · `D.free()` leaves nothing; calls after it do no harm.
- `D.quiet = [[x,y,rx,ry]…]` up to 16 places without grains, for words · `D.port = [x,y,scale]` the arch · `D.air = [top,bottom]` where dust may be. All css px.

**Grains** `c = D.cloud({n, pos, tone, size, light, loose})`: pos n*3, y up; tone 0 ember .. 3 white; each may be one number for all. Drawn in the order they are made.
- `c.to({pos, tone, light, size}, seconds, {spread, turn})` flies to a new form, also from the middle of a move; 0.02 s or less = at once.
- `c.show gain gather live spread model tint grow fall dense cover loud veil:[x,y,rx,ry,amount]` · `c.count` = draw only the first grains · `c.free()`
- Second form by hand: `day: {tone, light}` (or pos2, tone2, light2, size2) and `c.mix` 0..1.
- Second form by a front: `pos2 … order: n numbers`, `c.flow` = how far the front is; `front wave waveGain lap`.
- Endless ground: `c.wrap = [z0, length]`, `c.flow` = way gone (a cloud has `order` or `wrap`, not both).
- Line: `w: n numbers`, `c.hot = [place, width, strength, base]`, `c.upto` · figure of height 1: `c.walk = [phase, step, windX, windZ]`
- `c.hide` the form hides what stands behind it · `c.clip` 0 all, 1 inside the arch, 2 the ground

**Others** `D.shell(corners)` or `D.shell({pos, nx, nz, bias})` (= `D.mesh`): unseen, hides; `.model .show .free()`.
`D.glow({at, rx, ry, gain, clip, tone or col})`: soft light, `.free()`. With your own `tones` give `tone`, not `col`, or it stays gold.

**Files** `DustV2.files['_look/signs/goal.i16']` = data URI or ArrayBuffer takes the place of a file.
- `DustV2.font()` then `font-family: "Control Cormorant 2"`: upright, italic, 300 to 700; digits + − from numerals.ttf, one weight. Licence: OFL-cormorantgaramond.txt.
- `DustV2.sign('goal' | 'monster' | 'guide' | 'plan' | 'act')` → promise {n: 24000, pos, tone, light}. All have the same number of grains.
- `DustV2.bytes(url, key)` → ArrayBuffer · `DustV2.points(buffer, columns, scale = 8192)` → {n, pos, tone, light, raw}
- Make int16 from f32: `/usr/bin/python3 signs/pack.py IN.f32 OUT.i16 [--scale 8192]`. Numbers above 4 need a smaller scale.
- `DustV2.motion.matches` = reduced motion.
