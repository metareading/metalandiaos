# home v3 · Astra lift over unchanged controls (MET-3456 · MET-1568 · 20.12.2026 · zero push)
His word 20.12: „use the web controls we already have and use Astra only to enhance them visually, not doing new things, yet keeping the core and making it more dynamic … upgrade the control, not recreate it as new.“
The host (/index.html) injects <name>.css and <name>.js into the donor's own document (data-lift on the iframe). Donors are byte-identical.

| Control | Screen | Donor (unchanged) | Donor md5 | Lift | Made by |
|---|---|---|---|---|---|
| Метамер | 3 | /home/mettamer.html | 879d6fcdcefda83d883801d44341a8b5 | mettamer.css f31e0066ab8d64cb26270dd4a6a0032d · mettamer.js a4f2afbbe194c19c19bcb2356fce822a | gpt-6.3-astra high, codex exec, ~/astra-work/home-lift-v1/mettamer |
| I4 wheel (8 Антиагенти) | 4 | /i4/index.html (only #o8sec shown) | eb2ed647659242d49154db4c10537f54 | wheel.css 1d042ccbc15d7a649783db3553d43c7a (Astra's 0f341447 minus transition speedups) · wheel.js 994693bee217e5a0c242dea0de0d92b7 | same, ~/astra-work/home-lift-v1/wheel |
| Атентиометър | 9 | /home/atentiometar.html | 05fd8fd6b90df3ff24cf7a32f50c9bd3 | atten.css 7f1105f50e34a45255c3c47079538532 · atten.js 79fdb0cf71cb34a47195cf747aae4f33 | same, ~/astra-work/home-lift-v1/atten |

Screen 1: /home-film/ = byte copy of ~/astra-work/cinematic-v10 (Astra's upgrade of the live carousel engine 6cbcb684) except config.js (8 heroes, no dates, his word 19.12) and two paintings added to art/ (Klimt for mother, Hughes for storyteller, from /img). /home-pick/ stays in the repo, unused.
