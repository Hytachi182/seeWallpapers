# Living Mandelbulb

A three-dimensional Mandelbulb fractal, in **Tech**. The eighth-power bulb twists around its axis and slides towards its Julia relatives and back, so petals, craters and spires grow out of one another. The camera circles slowly, rises above the crown, sinks below the equator and drifts closer and farther.

The surface is ray-marched with a key light that follows the camera, soft shadows, ambient occlusion and a coloured rim. Colour comes from how close each point's orbit passes to the centre, light glows inside the deepest folds and small motes float behind the bulb.

Settings control the following:

- animation speed (zero freezes the scene)
- morphing (zero keeps the classic bulb still)
- camera distance
- palette: opal, ember, jade or amethyst
- inner glow and motes
- render detail

Everything is computed in code: no images, fonts or network requests. Shape and camera follow slow sines with unrelated periods, and every frame is a function of time, so `index.html?preview=100` always shows the same view.

The render buffer is bounded to the pixel count of 1920 × 1080 and scaled by the render detail setting. If the graphics card misses its frame rate for two seconds, the scene lowers its own resolution, down to 40 % of the chosen detail. Without WebGL 2 the static preview is shown.

Host pause and resume, visibility changes, frame-rate callbacks, graphics context loss and reduced motion (a still frame) are supported.

`build/check-living-mandelbulb.mjs` verifies deterministic previews, that time and every setting change the frame, invalid settings, reduced motion, zero speed, pause, 4K bounding, portrait layout and offline loading.
