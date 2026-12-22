# Mandelbrot Abyss

A continuous dive into the Mandelbrot set, in **Space**. Each dive starts on the whole figure and zooms at a steady rate for 110 seconds, down to details about 360 billion times smaller, then fades to dark and starts again somewhere else. The tour visits four places on the edge of the set: Seahorse Valley, a double spiral, Elephant Valley and a field of branching lightning.

Colour follows how fast each point escapes and flows slowly through the palette. A directional light makes the bands look carved, filaments thinner than a pixel become a steady glow instead of noise, and faint contour shells mark the inside of the set.

Settings control the following:

- animation speed (zero freezes the scene)
- destination: a tour of all four, or one of them on repeat
- palette: twilight, ember, lagoon, orchid, or ice and gold
- rotation (zero keeps the view upright)
- filament glow
- render detail

Everything is computed in code: no images, fonts or network requests. Graphics cards work in single precision, which breaks down after a zoom of about 100,000 times. The scene therefore iterates one reference orbit in double precision and lets the shader track only each pixel's tiny offset from it (perturbation theory with rebasing). Every frame is a function of time, so `index.html?preview=45` always shows the same view.

The render buffer is bounded to the pixel count of 1920 × 1080 and scaled by the render detail setting. If the graphics card misses its frame rate for two seconds, the scene lowers its own resolution, down to 40 % of the chosen detail. Without WebGL 2 the static preview is shown.

Host pause and resume, visibility changes, frame-rate callbacks, graphics context loss and reduced motion (a still frame) are supported.

`build/check-mandelbrot-abyss.mjs` verifies deterministic previews, that time and every setting change the frame, that all four destinations still show rich detail at the bottom of the dive, invalid settings, reduced motion, zero speed, pause, 4K bounding, portrait layout and offline loading.
