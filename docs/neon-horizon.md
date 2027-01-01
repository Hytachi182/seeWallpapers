# Neon Horizon

A retro synthwave landscape, in **Cinematic**. A glowing grid rushes towards the viewer, low-poly wireframe mountains pass on both sides, the gaps of a huge striped sun drift downwards and stars twinkle above.

Settings control the following:

- animation speed (zero freezes the scene)
- palette: sunset, mint, crimson or violet
- mountain height (zero flattens the landscape)
- neon glow
- star density

Everything is drawn in code on a 2D canvas: no images, fonts or network requests. Every frame is a function of time, so `index.html?preview=12` always shows the same view. The canvas is bounded to the pixel count of 1920 × 1080.

Host pause and resume, visibility changes, frame-rate callbacks and reduced motion (a still frame) are supported.
