# Model comparison: Jayson + sofa (same instruction)

Instruction: `JAYSON_PROMPT.md`. Side by side: `comparison.png` (scene) and `comparison-idle.png` (idle frame 1).
Each model's file and previews are in `<model>/`.

| Model | Time | Tool calls | Verdict |
|---|---|---|---|
| Haiku | ~3.5 min | 13 | Readable and charming, good lounging pose. A stray ink pixel floats top-left of the idle frames; frames 0 and 2 identical; palm print reads as stripes. |
| Sonnet | ~1.5 min | 11 | Fastest. Clean sofa but teal cushions break the brief; hair reads as a dark beanie; lounging figure is stiff. |
| Opus | ~3.5 min | 21 | Best: stubble, olive cargo pants, watch, clear silhouette and the best sofa (pink cushions, palm print, woven rattan). Most iterations. |

Chosen for the game: **Opus** `JAYSON_IDLE` and `JAYSON_LOUNGING`, copied to `src/assets/art/jayson.ts`.
The living-room `SOFA_TROPICAL` in the game comes from the furniture set (Sonnet), so the room stays consistent.

Observation: for single objects and tiles Sonnet was good enough and fast; characters (faces, poses at 32 px) benefit from Opus.
