# Same-instruction model comparison: Jayson + sofa

Each model got exactly this task (plus `docs/art/AGENT_BRIEF.md`), writing to
`docs/art/experiments/<model>/jayson.ts`. Previews: `docs/art/experiments/<model>/preview/`.

Task:
Create `docs/art/experiments/<MODEL>/jayson.ts` (import `PixelSprite` from
'../../../../src/assets/pixel-sprite' and `ART_PALETTE` from '../../../../src/assets/art/art-palette').
Exports:
- JAYSON_IDLE: 4 frames of 32x32, 3/4 top-down facing the camera, idle loop at ~4 fps.
  Jayson is a stocky, laid-back Florida guy in his 30s: short dark buzzed hair, stubble, tanned skin
  (`i`/`I`), a white sleeveless tank top, olive-green cargo pants, dark sneakers,
  a wristwatch. Arms hang at his sides. Frames: breathing (chest/shoulders up 1 px), and a blink on one frame.
  Outline stays put so he doesn't jitter.
- JAYSON_LOUNGING: 64x32 single frame: Jayson lying on his back, top-down, head on the left, one arm
  behind his head, holding a bottle. (Will be placed on the sofa.)
- SOFA_TROPICAL: 96x32 three-seat sofa top-down with palm-leaf print cushions and a rattan frame, back rest
  along the top edge.
Render previews into `docs/art/experiments/<MODEL>/preview/` (not tmp) with
`python3 tools/sprite_preview.py docs/art/experiments/<MODEL>/jayson.ts --out docs/art/experiments/<MODEL>/preview --scale 8`.
Also render a composite `docs/art/experiments/<MODEL>/preview/scene.png`: sofa with lounging Jayson on it and the
idle Jayson standing beside, on the wood-ish background colour #64382a, scaled 6x (use magick).
