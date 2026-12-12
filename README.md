# NEON STARLIGHT BLADE 霓虹星光刃

Fusion of **Neon Overdrive Online** + **STARLIGHT BLADE (3Dgl)**.

## Features
- 3D anime heroine action (procedural Three.js heroine): combo slash, waves, rank/combo, 星穹大招 ult
- Dodge + parry integrated: perfect dodge (early dash) & perfect parry (counter AoE, CD reset), bullet-time slowmo with watchdog
- Genshin-style wish pool: featured 5★ EVE banner, 50/50 + guarantee, soft pity 74 / hard pity 90, 4★ pity 10, constellations C0–C6 with stat bonuses, C6 dupe refund
- God mode behind promo code, achievements, AFK offline rewards, save with sanitize
- zh/en language toggle, PUBG-style DIY button layout editor (drag + size + opacity)
- Multiplayer rooms via the existing Cloudflare room server (`wss://neon-overdrive-online.auyukyeung2025.workers.dev`): lobby, host start sync, ghost player sync (simplified — each device runs its own waves)
- Battle-damage armor FX by HP tier (glowing energy cracks, hit/low-HP sparks,
  armor shards on heavy hits, outfit desaturation + scratches/grime/dark
  underlayer; healing/new run repairs) — armor only, no skin exposure
- Cyberpunk neon UI/fonts, mobile touch joystick + buttons, desktop WASD/J/K/Shift/L

## Eve model
`eve.obj` is decimated from the user-supplied 46MB OBJ (327k verts / 499k tris) to
~17k verts / ~56k tris (1.7MB) via vertex clustering, with MTL `Kd` colors baked as
vertex colors (no textures were supplied). Backdrop plane and duplicate outfit/hair
sets were removed. It auto-loads for the EVE character; the procedural heroine is
the fallback for other characters / load failure. A custom `.obj` can still be
loaded via the in-game file picker.

## Files
`data.js` i18n/characters · `save.js` · `systems.js` god/afk/achievements · `gacha.js` ·
`hero.js` procedural heroine + OBJ parser · `net.js` multiplayer · `diy.js` layout editor ·
`engine.js` 3D combat · `ui.js` panels · `main.js` boot · `sw.js` offline cache

Run: serve the folder over http(s) or open via GitHub Pages.
