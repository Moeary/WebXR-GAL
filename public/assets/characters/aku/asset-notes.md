# Aku / 赤羽 Asset Notes

## Final prompt

Use case: stylized-concept. Asset type: visual novel character sprite sheet for a browser galgame prototype. Create exactly three full-body sprites of the same 20-year-old adult university student character, evenly spaced left to right, same standing pose, same scale, same outfit, same camera angle. Expressions: neutral focused, confident grin, mildly annoyed with furrowed brows. Aku / 赤羽 is an athletic bluefin tuna motif adult college student with sharp confident eyes, high ponytail, silver-blue unbranded athletic jacket, navy sportswear, fresh tuna-red accents, subtle fin-inspired jacket silhouette, sneakers, and sports-club speed energy. PG-13, adult, non-official fan/prototype. No text, no watermark, no university logo, no official school identity, no real person, no copyrighted photo look, no revealing outfit. Generate on a flat #ff00ff chroma-key background for local alpha removal.

## Files

- `body_base.png`
- `faces/neutral.png`
- `faces/grin.png`
- `faces/annoyed.png`
- `neutral.webp`
- `grin.webp`
- `annoyed.webp`

## Face layer placement

The face layers are 135 x 162 px and are aligned for the 418 x 1254 px body canvas.

- Pixel placement: left 184 px, top 98 px.
- Percentage placement: left 44.0%, top 7.8%.
- Suggested render mode: draw `body_base.png`, then overlay the selected `faces/*.png` at the placement above.

## Quality notes

- Source was generated as a three-expression magenta chroma-key sheet, then processed locally with `ffmpeg colorkey` into alpha PNG/WebP assets.
- Alpha masks were spot-checked after export. Some viewers may show magenta or dark RGB data from fully transparent pixels; the alpha channel is present.
- The generator left tiny abstract jacket marks that read as decorative trim, not official or school branding. Repaint later if the art direction requires a completely mark-free jacket.
