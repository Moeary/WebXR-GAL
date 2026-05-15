# 槿蓝 / mako asset notes

Source workflow: generated with the built-in `image_gen` path through the `imagegen` skill, then cleaned locally with PowerShell `System.Drawing` chroma-key removal and `cwebp`.

Character lock:
- Adult university student, 21.
- Sperm whale motif: deep navy hair, whale-gray and pearl-white clothing, sound-wave and low-frequency memory cues.
- No official university logo, no real student reference, no text.

Generated source images:
- Full body green-screen source: `C:\Users\minec\.codex\generated_images\019e2700-eef5-7f83-9a98-280b8808a3eb\ig_0391e69c303bfa53016a05e4aa51e08199a0ab06603e1a77e3.png`
- Face expression green-screen sheet: `C:\Users\minec\.codex\generated_images\019e2700-eef5-7f83-9a98-280b8808a3eb\ig_0391e69c303bfa53016a05e591f41481999508d9473d8a2f17.png`

Final files:
- `body_base.png`
- `neutral.png`, `smile.png`, `shy.png`, `thinking.png`
- `neutral.webp`, `smile.webp`, `shy.webp`, `thinking.webp`
- `faces/neutral.png`, `faces/smile.png`, `faces/shy.png`, `faces/thinking.png`

Layering note:
- Suggested face overlay anchor for the full-body PNG: `left: 41.6%`, `top: 5.5%`, `width: 17.5%`, `height: 10.3%`.
- The current composite PNG/WebP files place the face layer at pixel rect `x=369, y=98, w=155, h=182` on an `887x1774` body.

Quality notes:
- Face layers are high-consistency because they came from one generated expression sheet.
- The full-body composites are usable previews, but the overlay can slightly cover hair strands. For production, prefer rendering `body_base.png` plus `faces/*.png` as separate layers in the engine.
