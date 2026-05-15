# Xieyin / 蟹音 Asset Notes

## Generation Path

- Mode: built-in `image_gen` via the `imagegen` skill.
- Source method: three full-body chroma-key standees generated on a flat green background, then converted to alpha locally.
- Chroma-key tool actually used: `ffmpeg chromakey=0x00ff00:0.22:0.04,format=rgba`.
- Reason: the local Python runtime failed to execute the skill helper, so the final alpha pass used an equivalent local chroma-key workflow.

## Final Prompt

Neutral/base prompt:

```text
Use case: stylized-concept
Asset type: visual novel character body base layer, transparent cutout source for chroma-key removal
Primary request: Create a full-body adult university student heroine character named Xieyin, an anthropomorphized mitten crab motif student council logistics lead for a PG-13 campus romance visual novel. She is clearly an adult 22-year-old college student, practical and organized, warm brown and autumn orange color palette, neat modern campus outfit, modest clothing, student council logistics vibe, holding a plain clipboard with blank forms and grid-like sheets but absolutely no readable text. Hair accessory subtly resembles small crab claws, but she remains fully human with no monster body parts. Her personality reads capable, proud, a little tsundere, lateral-thinking energy.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for removal.
Subject: single standing female adult university student, full body, same neutral forward-facing 3/4 pose, one hand holding clipboard, other hand relaxed; head and hair included, face intentionally simple neutral/minimal so separate expression face layers can be composited later.
Style/medium: polished 2D anime-inspired visual novel sprite, clean linework, soft cel shading, high consistency, game-ready cutout.
Composition/framing: portrait full-body sprite centered, generous padding around entire character, no crop, feet visible, no shadow.
Lighting/mood: clean soft studio lighting, upbeat campus youth romance tone.
Color palette: warm browns, autumn orange, pearl white accents, muted student council navy details; do not use green in the character.
Text: none.
Constraints: background must be one uniform #00ff00 with no shadows, gradients, texture, reflections, floor plane, or lighting variation. Keep subject fully separated from background with crisp edges. No cast shadow, no watermark, no logo, no school emblem, no readable text, no real person likeness, no official university identity, PG-13, adult college student, not childlike, not revealing.
Avoid: monsterization, crab claws as hands, shell armor, official logos, text, watermark, copyrighted photo look, sexualized outfit, childish proportions.
```

Proud and flustered prompts reused the same identity/costume constraints and changed only the requested expression to `proud confident expression` or `flustered tsundere expression with light blush`.

## Files

- `body_base.png`: 941x1672 PNG with alpha, based on the neutral full-body standee.
- `neutral.webp`: 941x1672 lossless WebP with alpha.
- `proud.webp`: 941x1672 lossless WebP with alpha.
- `flustered.webp`: 941x1672 lossless WebP with alpha.
- `faces/neutral.png`: 330x285 PNG with alpha.
- `faces/proud.png`: 330x285 PNG with alpha.
- `faces/flustered.png`: 330x285 PNG with alpha.

Existing SVG placeholders in this directory were left untouched.

## Face Layer Placement

Use the face layers without scaling on the 941x1672 body canvas.

- Top-left: `31.0% x`, `2.5% y`.
- Pixel top-left: `292, 42`.
- Layer size: `35.1% w`, `17.0% h`.
- Pixel size: `330 x 285`.

## Quality Notes

- The final game-ready WebP sprites are the most reliable assets for direct use today.
- `body_base.png` is not a true blank-face base; it is the neutral alpha standee, because the user requested stopping further generation and using the three existing green-screen standees.
- Face layers are cropped head/face overlays from the same three standees. They include hair and a little neck/shoulder edge, which helps alignment but is not a clean feature-only facial rig.
- The green RGB values remain in fully transparent pixels, which is normal for chroma-key PNGs. Alpha validation passed: transparent corners have alpha 0.
