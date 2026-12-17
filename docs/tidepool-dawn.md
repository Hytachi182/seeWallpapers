# Tidepool Dawn

A rocky tide pool at sunrise, seen in cross-section, in **Nature**. Above the water, a back ledge of barnacled rock with a slimy green tidal band stands against a calm sea, a low sun with a glittering reflection and gulls crossing a sky that brightens from dawn to morning. Below the surface the pool is alive: anemones wave their tentacles, starfish and sea urchins rest on the sand, a hermit crab and a crab wander the floor, shrimp dart in short hops, a lone fish and two small schools swim lazy paths, and bubbles rise through swaying kelp.

The tide rises and falls on a 72-second cycle. The water level moves against the rock, the kelp stretches and shortens to follow it, and foam flecks thicken at high tide. Ripples of light play on the sand, sunbeams slant down from the surface and boulders frame the pool on both sides.

Settings control the following:

- animation speed (zero freezes the scene)
- tide height (zero keeps the level still)
- amount of sea life (zero empties the pool)
- time of day, from dawn to morning
- light ripples and sunbeams

Everything is drawn in code: no images, fonts or network requests. Every position is a function of time, so `index.html?preview=17` produces the same frame every time (high tide, with the hermit crab and crab on the sand). The rock, sand and sky are built once off-screen and rebuilt only when the size or time of day changes. The render buffer is bounded to 1920 × 1080.

Host pause and resume, visibility changes, frame-rate callbacks and reduced motion (a still frame) are supported. Portrait screens keep the pool proportions and scale to the screen height.

`build/check-tidepool-dawn.mjs` verifies deterministic previews, that time, tide, sea life, time of day and light ripples each change the frame, invalid settings, reduced motion, zero speed, pause, 4K bounding, portrait layout without horizontal overflow, and offline loading.
