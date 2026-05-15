# Huilan Asset Notes

## Final prompt

Use case: stylized-concept
Asset type: visual novel full-body character sprite source for transparent-background extraction
Primary request: Create one consistent full-body standing sprite of Huilan / 洄澜, an adult 23-year-old Chinese sturgeon-inspired graduate student heroine for a PG-13 campus visual novel prototype. She is composed, classical, quiet, and dignified, with a Yangtze estuary conservation volunteer feeling.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background only.
Subject: adult university graduate student woman, mature proportions, calm posture, long dark silver-gray hair or low ponytail, silver-gray / blue-gray / cool white outfit, modest layered campus clothing with subtle aquatic formal details, hair ornaments inspired by sturgeon bony scutes or armor plates, ancient fish dignity, conservation volunteer aura. Neutral facial expression, eyes forward, no hand covering face, full body visible from head to shoes.
Style/medium: polished 2D visual novel character sprite, clean anime-adjacent illustration but not childish, crisp silhouette, game asset, high consistency, transparent-ready edges.
Composition/framing: portrait full-body sprite centered, generous padding around the whole figure, same standing pose usable for multiple expressions, face unobstructed and front-facing enough for expression overlays.
Lighting/mood: soft even studio lighting on subject only, no cast shadow, no floor contact shadow.
Color palette: silver gray, blue gray, cool white, deep muted navy accents; do not use #00ff00 anywhere in the subject.
Text: none.
Constraints: no logos, no school emblem, no official university identity, no real person likeness, no text, no watermark, no food/collectible framing, no revealing clothing, no childish proportions, no extra characters, no background objects.
Chroma-key requirement: The background must be one uniform #00ff00 color with no shadows, gradients, texture, reflections, floor plane, or lighting variation. Keep the subject fully separated from the background with crisp edges.

## Files

- `body_base.png`: transparent full-body base, produced from the green-screen source using the imagegen chroma-key removal helper.
- `neutral.png`: transparent full-body neutral expression, currently identical to `body_base.png`.
- `neutral.webp`: lossless WebP conversion of `neutral.png` for current runtime use.
- `faces/neutral.png`: transparent neutral face layer cropped from the same base.
- `faces/soft.png`: transparent face layer with a subtle gentle smile.
- `faces/serious.png`: transparent face layer with a firmer mouth and focused brows.
- `faces/distant.png`: transparent face layer with a reserved, faraway expression.
- `soft.webp`, `serious.webp`, `distant.webp`: transparent full-body expression composites.

## Face Layer Placement

Canvas size: 864 x 1821.

Suggested overlay rectangle for all `faces/*.png` layers:

- Top-left: x 36.8%, y 4.5%
- Size: width 26.4%, height 13.7%
- Pixel rectangle: x 318, y 82, width 228, height 250

## Quality Notes

- Character direction matches the adult graduate student / Chinese sturgeon conservation concept and avoids school logos, real-person identity, food framing, or collectible framing.
- Alpha extraction is usable, with transparent corners and no obvious solid green background. Some very fine hair edges may have minor chroma-key softness and should be checked in-game against bright backgrounds.
- `soft`, `serious`, and `distant` were completed as controlled face-layer differentials from the neutral face, with an imagegen expression sheet used as visual reference. This preserves body, outfit, hair, and accessory alignment across all runtime WebP composites.
