# Origami Meadow

A meadow made entirely of folded and cut paper, in **Nature**. Five creased paper hills overlap in layers, each one faceted into lit and shaded triangles and casting a soft shadow on the layer behind it. The layers drift in gentle parallax, the far ones slowly and the near ones faster.

Everything moves like paper. A sun with a ring of folded rays turns slowly, scalloped clouds glide past, origami cranes beat their folded wings across the sky and butterflies flutter over the hills with their wings squashing open and shut. Paper tulips sway and open and close, a paper fox trots along a hill with a swishing tail, a paper deer walks a farther ridge, a paper boat bobs down a river of scrolling paper waves and folded paper petals tumble through the air.

Settings control the following:

- animation speed (zero freezes the scene)
- season: spring, summer, autumn or winter, each with its own paper palette and falling paper
- number of cranes (butterflies follow it)
- parallax depth (zero keeps the hills still)
- falling paper petals

Everything is drawn in code: no images, fonts or network requests. Every position is a function of time, so `index.html?preview=40` produces the same frame every time (spring, with the deer, fox and boat in view). The five paper layers are rendered once into off-screen strips and moved as images, and are rebuilt only when the size or season changes. The render buffer is bounded to 1920 × 1080.

Host pause and resume, visibility changes, frame-rate callbacks and reduced motion (a still frame) are supported. Portrait screens scale the meadow to the screen height.

`build/check-origami-meadow.mjs` verifies deterministic previews, that time, each season, cranes, parallax and petals change the frame, invalid settings, reduced motion, zero speed, pause, 4K bounding, portrait layout without horizontal overflow, and offline loading.
