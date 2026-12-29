# Ink Mountains

An ink wash landscape that paints itself, in **Nature**. On textured rice paper, brush strokes bring up a red sun, four ranges of misty mountains, an old tree, a pavilion or pagoda, water and a red seal. A fisherman's boat then drifts by and cranes cross the sky. The ink bleeds, dries and finally dissolves into mist before a different landscape begins, about every 104 seconds.

Settings control the following:

- animation speed (zero freezes the scene)
- season: pine, cherry blossom, red maple or snow, with matching petals, leaves or flakes
- mist between the mountains
- paper: rice, tea, celadon or a moonlit night with pale ink

Everything is drawn in code with WebGL 2 and a 2D canvas: no images, fonts or network requests. Mountains and brushwork are prepared once per landscape, so each frame stays light. Every frame is a function of time, so `index.html?preview=76` always shows the same view. The canvas is bounded to the pixel count of 1920 × 1080.

Host pause and resume, visibility changes, frame-rate callbacks and reduced motion (a finished, still painting) are supported.
