# home v3 · Astra lift over unchanged controls (MET-3456 · MET-1568 · 20.12.2026 · zero push)
His word 20.12: „use the web controls we already have and use Astra only to enhance them visually, not doing new things, yet keeping the core and making it more dynamic … upgrade the control, not recreate it as new.“
The host (/index.html) injects <name>.css and <name>.js into the donor's own document (data-lift on the iframe). Donors are byte-identical.

| Control | Screen | Donor (unchanged) | Donor md5 | Lift | Made by |
|---|---|---|---|---|---|
| Метамер | 3 | /home/mettamer.html | 879d6fcdcefda83d883801d44341a8b5 | mettamer.css f31e0066ab8d64cb26270dd4a6a0032d · mettamer.js a4f2afbbe194c19c19bcb2356fce822a | gpt-6.3-astra high, codex exec, ~/astra-work/home-lift-v1/mettamer |
| I4 wheel (8 Антиагенти) | 4 | /i4/index.html (only #o8sec shown) | eb2ed647659242d49154db4c10537f54 | wheel.css 1d042ccbc15d7a649783db3553d43c7a (Astra's 0f341447 minus transition speedups) · wheel.js 994693bee217e5a0c242dea0de0d92b7 | same, ~/astra-work/home-lift-v1/wheel |
| Атентиометър | 9 | /home/atentiometar.html | 05fd8fd6b90df3ff24cf7a32f50c9bd3 | atten.css 7f1105f50e34a45255c3c47079538532 · atten.js 79fdb0cf71cb34a47195cf747aae4f33 | same, ~/astra-work/home-lift-v1/atten |

Screen 1: /home-film/ = byte copy of ~/astra-work/cinematic-v10 (Astra's upgrade of the live carousel engine 6cbcb684) except config.js (8 heroes, no dates, his word 19.12) and two paintings added to art/ (Klimt for mother, Hughes for storyteller, from /img). /home-pick/ stays in the repo, unused.

## One gold layer · home v6 (21.12.2026 · MET-1568)
His word 21.12: „the yellow is actually different from the one we use and should be … fixed from us“.
`gold.js` (md5 eba0b6831724b8ea183b7dc98080cb03) is added by the host into every control frame except screen 1 (/home-cine/, owned by MET-3456 paintings). At run time it turns the old gold (hex E8C77E, rgb 232,199,126) into #ffd98a / rgb 255,217,138 in style text, sheet rules, inline styles, SVG paint and canvas paint. Donors stay byte-identical (md5s above unchanged). Host: 93 × rgb(a) 232,199,126 → 255,217,138.
Proof: `window.__oneGoldLeft()` in each frame = 0 at 390 and 1280 (sandbox metabrain/inbox/MET-1568/one-gold/shots/gold-left.json).

## Astra lift v2 · hero cup (screen 2) and Метамер (screen 3) · 21.12.2026 · MET-1568
His word 21.12: „the original is more light than gold - check the original attentiometer … do 2 more iterations … in direction 3D, animation and how the user see the detailed info/start clicking and playing collecting cards and points“ · „Yes, put it in“.
GPT-6.3-Astra xhigh, 2 rounds, ~/astra-work/home-lift-v2/. Grains cream like the original attentiometer (rgb 249,242,201). cup.css f0c268359e16cdd5f5f34816534f75ef · cup.js 24e85fd50993d9fa4787dc794824a4c5 · mettamer.css 85ee2b4a5c6f221e2e7af2f0f9fdafd9 · mettamer.js 6023b49dd62f337be6b3b00d6ad0d0e0 (v1 Метамер lift replaced; v1 in git 51a264c). Donors unchanged: new-woman/index.html 7169c3c4…, home/mettamer.html 879d6fcd….

## Eidolon avatars per production · screen 2 · 21.12.2026 · MET-1568
His words 21.12: „do the eidolon avatars for the other productions - for NewWoman is the wings/butterfly … Do 1 for MetaTeen first“ · „Yes, all 6“ · „Yes, put them in“.
cup.js = avatars.js + lift.js (GPT-6.3-Astra xhigh, ~/astra-work/home-lift-v2/avatars/), md5 2b250ade162a50a7692ea0f3ef799aba; cup.css md5 3ba166d8abf2749a2c1420f4a5011531. The host passes the picked hero (__heroRole + 'herorole' event); woman keeps the New Woman wings, the 7 others get their own figure: teen book+8 stars, man staff+sun-compass, reader book→eye, writer quill→key, storyteller lantern→road, mother two hearts, director film frame of 8 lights.
