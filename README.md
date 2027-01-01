<p align="center">
  <img src="seewallpaper.png" alt="seeWallpaper logo" width="112" />
</p>
<h1 align="center">seeWallpaper</h1>
<p align="center"><strong>Animated scenes. Your displays. Your atmosphere.</strong><br />A Windows application created by <strong>Michael Ruffenach</strong>.</p>
<p align="center">
  <a href="https://github.com/Hytachi182/seeWallpapers/actions/workflows/ci.yml"><img src="https://github.com/Hytachi182/seeWallpapers/actions/workflows/ci.yml/badge.svg" alt="Windows tests" /></a>
  <a href="https://github.com/Hytachi182/seeWallpapers/releases/latest"><img src="https://img.shields.io/github/v/release/Hytachi182/seeWallpapers?style=flat-square&amp;color=8b7cff" alt="Latest release" /></a>
  <a href="https://github.com/Hytachi182/seeWallpapers/releases"><img src="https://img.shields.io/github/downloads/Hytachi182/seeWallpapers/total?style=flat-square&amp;color=38bdf8" alt="Downloads" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011-0078d4?style=flat-square" alt="Windows 10 and 11" />
  <a href="https://github.com/Hytachi182/seeWallpapers/stargazers"><img src="https://img.shields.io/github/stars/Hytachi182/seeWallpapers?style=flat-square" alt="GitHub stars" /></a>
</p>
<p align="center">
  <a href="https://github.com/Hytachi182/seeWallpapers/releases/latest/download/seeWallpaper-Setup-x64.exe"><img src="https://img.shields.io/badge/Download-Windows%20installer-8b7cff?style=for-the-badge&amp;logo=windows" alt="Download the Windows installer" /></a>
  <a href="https://github.com/Hytachi182/seeWallpapers/releases/latest/download/seeWallpaper-Portable-x64.zip"><img src="https://img.shields.io/badge/Download-Portable%20ZIP-292e40?style=for-the-badge" alt="Download the portable ZIP" /></a>
</p>
<p align="center">
  <a href="https://buymeacoffee.com/hytachi182"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy me a coffee — Support seeWallpaper" height="50" width="180" /></a>
</p>
<p align="center">
  <a href="#get-started">Get started</a> · <a href="#features">Features</a> · <a href="#the-scenes">Previews</a> · <a href="docs/template-format.md">SDK</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="https://github.com/Hytachi182/seeWallpapers/issues/new/choose">Report an issue</a>
</p>

![seeWallpaper gallery with scene previews and per-display application](docs/images/gallery.png)

## Watch the demo

[![Watch the seeWallpaper video demo](docs/images/demo.jpg)](docs/videos/seeWallpaper.mp4)

[Watch or download the full video](docs/videos/seeWallpaper.mp4) (2 min 3 sec, 1080p). Click the preview to open the MP4.

## Get started

**System metrics (unreleased):** open a scene's **Customize** window and enable **System metrics**. Choose CPU, RAM, uptime, power and computer name, then adjust position, values/gauges/history graphs, color, size, panel opacity and edge spacing. Changes appear in the preview and on displays already using that scene, and are saved per scene. Theme-specific widgets retain their own controls. Network, disk, GPU and temperature collectors are not included yet.

<!-- release-info:start -->
Source version: **1.23.0**. Download buttons follow the latest published stable release. A newer source version becomes available for download only after its Windows packages are published.
<!-- release-info:end -->

The download buttons always point to the **latest stable release**, with no GitHub account required. Find all versions and their checksums in [Releases](https://github.com/Hytachi182/seeWallpapers/releases).

| Distribution | Best for | Getting started |
| --- | --- | --- |
| **[Windows installer](https://github.com/Hytachi182/seeWallpapers/releases/latest/download/seeWallpaper-Setup-x64.exe)** | Shortcuts and Windows integration | Open the EXE, choose your options, and launch the app. |
| **[Portable ZIP](https://github.com/Hytachi182/seeWallpapers/releases/latest/download/seeWallpaper-Portable-x64.zip)** | Launching after extraction | **Extract all**, then open **Launch seeWallpaper.cmd** in the extracted folder. |
| **[SHA-256 checksums](https://github.com/Hytachi182/seeWallpapers/releases/latest/download/SHA256SUMS.txt)** | Checking downloaded files | Compare the checksum with `Get-FileHash -Algorithm SHA256`. |

**Requirements:** Windows 10 version 2004 or later, or Windows 11, 64-bit. .NET is included. The ZIP launcher and installer check WebView2; installing it initially requires Internet if it is missing. Built-in scenes then run offline.

**Updating:** quit the previous app (right-click its notification area icon, then **Quit and remove wallpapers**) before installing or extracting the new version. Personal scenes and settings remain in `%LocalAppData%\seeWallpaper`, shared by the portable and installed editions.

**Automatic updates (unreleased):** choose **Check update**, then **Install and restart**. The app downloads the package for your installed or portable edition, shows progress, verifies SHA-256, closes, installs and restarts automatically. You can cancel before installation. The first version containing this feature must be installed manually once. See [Application updates](docs/application-updates.md).

**Language (unreleased):** use the **Language** button near Settings to switch immediately between **Français**, **English**, **Deutsch**, **Español**, **Lëtzebuergesch**, **Română**, **Polski** and **Italiano**. The app remembers your choice in `%LocalAppData%\seeWallpaper\language.json`, including after a Windows restart. On first launch it follows the Windows UI language when supported, otherwise English. Switching languages keeps your page and wallpapers active.

> The app and installer are not yet signed with a publisher certificate. Download files from this repository's Releases. The included WebView2 bootstrapper has a Microsoft signature verified during the build.

[Installer guide](docs/windows-installer.md) · [ZIP guide](docs/windows-portable.md)

## Features

| | Available today |
| --- | --- |
| **Your scene, your display** | Apply to one or more monitors, with a different scene on each display. |
| **Visual identification** | View the monitor layout and identify displays before applying. |
| **Duplicate or span** | Use the same wallpaper everywhere or span it across the entire desktop. |
| **Customize** | Preview scenes, adjust their settings, and save favorites. |
| **New scenes online** | The **Online** page offers wallpapers newly published on GitHub and updates to installed ones, verified before installation. |
| **Share** | Import, export, and duplicate `.seewall` packages. |
| **Tune performance** | Choose a performance profile and configure fullscreen or battery pauses; wallpapers pause when the session locks. |
| **Runs in the background** | Closing the window keeps wallpapers running from the notification area; right-click the icon to quit. |
| **Restore your desktop** | Restore saved assignments when the app starts. |
| **Windows integration** | Shortcuts, desktop context menu, `.seewall` opening, optional sign-in startup, and uninstall. |

<details>
<summary><strong>See display management</strong></summary>

![Display management with independent scene selection](docs/images/screens.png)

Choose **Apply to my displays**, select your monitors, and click **Apply**. The **Displays** page also lets you choose, replace, or remove a wallpaper on a single monitor.

Numbers match the app's identification labels. **Duplicate** and **Span** replace all instances. Applying to one display after spanning restores independent assignments.

Screen sizes are detected from Windows in physical pixels; Windows scaling does not change the wallpaper's target rectangle. Use **Duplicate** for a complete copy of the same scene on each screen, or **Span** for one panorama across the desktop. [Multi-monitor scaling notes](docs/multi-display-scaling.md).

Three-monitor functional tests can be run with `build/test-multi-display-functional.ps1`, including against an extracted portable ZIP. They check actual rendered content, edge coverage, DPI contexts, assignment transitions and persistence. [Test instructions](docs/multi-display-scaling.md#repeatable-functional-tests).

</details>

## The scenes

<!-- template-summary:start -->
**84 wallpapers are included.** Browse the [complete catalogue](docs/template-catalogue.md) for scene names, previews, creators, and versions.
<!-- template-summary:end -->

**New Anime collection:** five original scenes with adjustable energy color, animation speed, and atmosphere intensity. They work offline and can be assigned independently to your displays.

| Ninja Anime | Hidden Village |
| --- | --- |
| ![Masked rooftop guardian and crimson moon](templates/ninja-anime/preview.jpg) | ![Lantern-lit mountain village](templates/hidden-village/preview.jpg) |
| Shinobi Energy | Orange Ninja |
| ![Shinobi surrounded by rotating energy seals](templates/shinobi-energy/preview.jpg) | ![Orange-cloaked ninja overlooking a golden valley](templates/orange-ninja/preview.jpg) |
| Anime Moon Battle | Crimson Valley |
| ![Airborne duel beneath a blue moon](templates/anime-moon-battle/preview.jpg) | ![Lone warrior beneath a crimson maple overlooking a sunset valley](templates/crimson-valley/preview.jpg) |

| Pure Cosmos | Lunar Silence |
| --- | --- |
| ![Spiral galaxy and giant planet over a mirror sea](templates/pure-cosmos/preview.jpg) | ![Astronaut on the Moon beneath a blue Earth](templates/lunar-silence/preview.jpg) |
| Solar System | Robot Workshop |
| ![The Sun and the eight planets](templates/solar-system/preview.jpg) | ![Three robots in a quiet hangar](templates/robot-workshop/preview.jpg) |
| Astral Frontier | Orbital Earth |
| ![Astronaut facing a galaxy and the night side of the Earth](templates/astral-frontier/preview.jpg) | ![The Earth surrounded by satellites](templates/orbital-earth/preview.jpg) |
| Neon Ronin | Desert Wanderer |
| ![Hooded samurai and his cat facing a neon megacity](templates/neon-ronin/preview.jpg) | ![Cloaked wanderer above a desert at sunset](templates/desert-wanderer/preview.jpg) |
| Pirate Cove | |
| ![Young pirate overlooking a sunset cove](templates/pirate-cove/preview.jpg) | |

| Aurora Borealis | Ocean Dusk |
| --- | --- |
| ![Northern lights and mountains](templates/aurora-borealis/preview.jpg) | ![Waves and sunset reflections](templates/ocean-dusk/preview.jpg) |
| Sakura Night | Event Horizon |
| ![Cherry blossoms beneath the moon](templates/sakura-night/preview.jpg) | ![Black hole and accretion disk](templates/event-horizon/preview.jpg) |

Also included: **Moonlit Dunes**, **Firefly Grove**, **Spectral Forge**, **Digital Rain 3D**, **Data Tunnel**, **Rainy Window**, **AI Core**, **Neural Network**, and **Operations Center**. The last displays CPU, memory, battery, and uptime measurements received from the system.

[Explore the scenes and rendering tools](docs/template-artwork.md)

**Crystal Run** is an original self-playing pixel platform adventure: a survey robot jumps between floating ruins, collects crystals and reaches beacons across dawn, twilight and moonlight trails. [Theme details](docs/crystal-run.md).

**Orbital Defender** is an original self-playing retro space shooter with drone formations, dodging autopilot, destructible shields and escalating waves. [Theme details](docs/orbital-defender.md).

**Amber Maze** is an original self-playing maze chase with a lantern robot, collectible shards, patrolling sentinels, overcharge bonuses and freshly generated labyrinths. [Theme details](docs/amber-maze.md).

**Rooftop Rivals** is an original self-playing arcade robot fight with punches, kicks, guards, jumps, energy pulses and best-of-three matches on a rooftop at dusk. [Theme details](docs/rooftop-rivals.md).

**Burrow Battle** is an original self-playing artillery battle with tiny burrower crews, wind-driven shots, destructible islands, blast knockback and automatic rematches. [Theme details](docs/burrow-battle.md).

**Rose Riviera** is an original rose-pink coastal fashion miniature with a turquoise pool, tropical flowers, a pearlescent convertible, drifting petals and warm lights. [Theme details](docs/rose-riviera.md).

**Inkbound Courier** is an original manga rooftop scene in ivory, midnight ink and vermilion, with an adult messenger overlooking a coastal town, wind-borne petals, drifting harbor mist and softly glowing windows. [Theme details](docs/inkbound-courier.md).

**Satin Afterglow** is an original, fully clothed adult manga fashion scene on a twilight terrace, with a burgundy evening dress, rose petals, warm lanterns, distant city haze and gentle star glimmers. [Theme details](docs/satin-afterglow.md).

**Stratos Flight** features original fictional combat jets moving in formation above sunlit clouds, with gentle banking, flight-path contrails, engine glow and drifting foreground vapor. [Theme details](docs/stratos-flight.md).

**Midnight Drive** follows an original sports coupe along an elevated city highway at dusk, with spinning wheels, live suspension, streetlight reflections on the paint, headlight beams, tail light trails, passing traffic and wet asphalt. Optional moonlit night and rain. [Theme details](docs/midnight-drive.md).

**Lofi Hideaway** is a cozy late-night room with a sleeping cat breathing on the windowsill, rain trickling down the glass over a blurred city, a spinning record with floating notes, a steaming mug, a warm desk lamp, fairy lights and passing car lights. [Theme details](docs/lofi-hideaway.md).

**Snowglow Village** is a snowy Christmas village at night with a decorated tree and glowing star, a toy train circling it, chasing roof lights, chimney smoke, a snowman, falling snow and Santa's sleigh crossing the moon. [Theme details](docs/snowglow-village.md).

**Stormwatch Lighthouse** braves a night storm at sea: a rotating lantern beam sweeps the waves, layered swells burst into spray against the cliff, lightning forks through racing clouds, rain lashes sideways and a fishing boat rides the swell. [Theme details](docs/stormwatch-lighthouse.md).

**Koi Autumn Pond** looks down on a Japanese garden pond in golden autumn light: koi glide, dive and rise to sip at the surface, maple leaves tumble down and ripple the water, sun rays play over the pebbled floor, and a red bridge crosses between mossy stones, with optional dusk lanterns and rain. [Theme details](docs/koi-autumn-pond.md).

**Floodlight Derby** is a night football match that plays itself: two teams pass, tackle, cross and shoot in a simulated game, keepers dive, shots ring off the post, and goals set off flares in the packed stands, followed by a broadcast camera and a live scoreboard. [Theme details](docs/floodlight-derby.md).

**Clockwork Observatory** is a steampunk observatory at night: a brass telescope tracks the stars through the turning dome, interlocking gears drive the machinery, a long-case clock shows the real time and rings an automaton bell, an orrery shows today's planets, and steam hisses from a valve. [Theme details](docs/clockwork-observatory.md).

**Night Train Viaduct** follows a night train across a tall stone viaduct above a moonlit river: the steam locomotive's wheels and side rods turn, passengers sit in the lit carriages, the headlamp sweeps the rails, a signal turns red as the train passes, and a mountain village glows under the stars, with optional snowfall and blue hour. [Theme details](docs/night-train-viaduct.md).

**Bioluminescent Tide** is a moonless beach where every breaking wave lights up electric blue: the glow peels along each crest, runs up the wet sand and drains away in sparks, while a night walker leaves flashing footprints, jellyfish pulse under the swell and the Milky Way arches overhead. [Theme details](docs/bioluminescent-tide.md).

**Glasshouse Conservatory** is a Victorian glasshouse on a rainy afternoon: raindrops run down the iron-ribbed vault, palms, ferns and monstera line a tiled aisle with a splashing fountain, butterflies flutter, mist rises and sunbeams break through between showers, with pendant lamps glowing towards dusk. [Theme details](docs/glasshouse-conservatory.md).

**Liftoff Dawn** is a rocket launch on a seaside pad: the countdown runs, the tower arms swing away, the engines light in a billow of smoke and the rocket climbs on a long exhaust trail through the clouds into starry space, dropping its first stage before the next launch fades in. [Theme details](docs/liftoff-dawn.md).

**Drifting Jellyfish** fills the deep blue with jellyfish of every size that pulse and wander across the whole screen, their bells glowing, tentacles and frilly arms trailing, while marine snow sinks through slow shafts of light. [Theme details](docs/drifting-jellyfish.md).

**Pocket Quest** is a handheld console playing a monster-collecting adventure by itself: the hero crosses a village and tall grass, a wild creature appears, a turn-based battle plays out on the four-shade screen, and the next creature is caught with a ball. [Theme details](docs/pocket-quest.md).

**Lantern Fairground** is a night fair on the shore of a pond: a great Ferris wheel turns with swinging gondolas and patterned spoke lights, a carousel gallops under its striped roof, strings of bulbs chase between the stalls and the big top, sky lanterns drift up and fireworks burst over the hills, all mirrored in the rippling water. [Theme details](docs/lantern-fairground.md).

**Balloon Valley Sunrise** watches hot-air balloons drift over a misty mountain valley at dawn: striped envelopes turn slowly in the low sun, burners flare and light them from inside, mist drifts between ridges that fade into the haze, and sun rays fan out across the sky. [Theme details](docs/balloon-valley-sunrise.md).

**Comet Pinball** is an original neon space pinball table that plays itself: real ball physics, AI flippers that sometimes miss, pop bumpers, slingshots, drop targets, an orbit lane, multiball and three-ball games that restart automatically. [Theme details](docs/comet-pinball.md).

**Harvest Hollow** is a cozy self-playing pixel farm: a farmer tills, sows, waters and harvests carrots, sunflowers and pumpkins, ships them for coins, sleeps through the night and fishes on the frozen pond in winter as the seasons turn. [Theme details](docs/harvest-hollow.md).

**Tidepool Dawn** is a rocky tide pool at sunrise in cross-section: anemones wave, starfish and urchins rest on the sand, a hermit crab and a crab wander, shrimp dart, small fish school past and the tide slowly rises and falls. [Theme details](docs/tidepool-dawn.md).

**Origami Meadow** is a landscape of folded paper: creased hills in parallax, origami cranes and butterflies, a paper fox and deer, swaying tulips and a paper boat on a river, in four paper seasons. [Theme details](docs/origami-meadow.md).

**Mandelbrot Abyss** is a continuous dive into the Mandelbrot set: spirals, seahorse tails, elephant trunks and branching lightning unfold one inside another as the view zooms hundreds of billions of times deeper. [Theme details](docs/mandelbrot-abyss.md).

**Living Mandelbulb** is a three-dimensional fractal that twists, folds and unfolds in soft light while the camera slowly circles it. [Theme details](docs/living-mandelbulb.md).

**Ink Mountains** is an ink wash landscape that paints itself on rice paper: misty mountains, an old tree, a drifting boat and cranes appear stroke by stroke, then dissolve before a new landscape begins. [Theme details](docs/ink-mountains.md).

**Neon Horizon** is a retro synthwave drive: a neon grid rushes between low-poly wireframe mountains towards a huge striped sunset. [Theme details](docs/neon-horizon.md).

**Emberwatch Knight** features an articulated armored knight patrolling a twilight castle terrace, raising a shield and practicing sword movements, with a flowing teal cape, torches, mist and embers. [Theme details](docs/emberwatch-knight.md).

**Hollow Lantern** is an original Halloween manor scene with a floating cloth ghost, wing-beating bats, flickering jack-o-lanterns, drifting ground mist and autumn leaves. [Theme details](docs/hollow-lantern.md).

**Gilded Court** is an original royal palace with a sapphire-robed sovereign, marching articulated guards, flowing gown and banners, fountain jets and ripples, golden illumination and rose petals. [Theme details](docs/gilded-court.md).

**Velvet Circuit** is an original self-playing pinball machine with a chrome ball, reactive mechanical flippers, physical collisions, spring launches, illuminated bumpers, target banks and three-ball games. [Theme details](docs/velvet-circuit.md).

**Copper Current** is a detailed dark green circuit board with copper traces, chip packages, tiny components, moving light signals and softly glowing LEDs. [Theme details](docs/copper-current.md).

**Neon Rally** is a self-playing retro paddle duel with predictive autopilots, spin, accelerating rallies, mint/coral lighting and first-to-seven matches. [Theme details](docs/neon-rally.md).

Seven more automatic pixel worlds are included: **Pixel Defender**, **Castle Raid**, **Tiny City**, **Dungeon Loop**, **Pixel Island**, **Robot Factory**, and **Tower Climber**. Watch drone battles, fortress raids, city life, dungeon exploration, island construction, robot production and endless climbing. [Theme details](docs/pixel-worlds.md).

**Rain on Glass** adds realistic water over an original city photograph: droplets settle, merge, refract the scenery and slide down the glass with fading wet trails. [Theme details](docs/rain-on-glass.md).

**Meteor Shower** brings a photographic Milky Way above a mountain lake, with automatic shooting stars, fine luminous trails, subtle scintillation and occasional brighter fireballs. [Theme details](docs/meteor-shower.md).

**War Front** animates the supplied battle illustration with drifting smoke, flickering fires and embers, distant tracers, jet exhaust, helicopter rotors and harbour reflections. The original soldiers stay fixed. [Theme details](docs/war-front.md).

**Iron Vanguard** is an original procedural military outpost at dusk: a tank fires with recoil, muzzle flash and smoke, searchlights sweep the sky, helicopters and paratroopers cross the horizon, a lookout raises binoculars, a soldier patrols and a flag waves. [Theme details](docs/iron-vanguard.md).

**Particle Nexus** uses the bundled particles.js library for luminous drifting nodes, fine proximity links and optional pointer connections, with adjustable colors, density and speed. [Theme details](docs/particle-nexus.md).

**Winter Snowfall** adds photographic alpine winter scenery with three depths of animated snow, softly defocused nearby flakes and gentle directional wind. [Theme details](docs/winter-snowfall.md).

**Alpine Thunderstorm** brings photographic storm scenery with layered wind-driven rain, drifting haze, lake ripples and branching lightning illuminating the clouds and water. [Theme details](docs/alpine-thunderstorm.md).

**Underwater Blue** brings a living photographic reef with swimming tropical fish, animated tails, a distant shoal and rising bubble streams, alongside moving sunlight, seabed reflections and suspended particles. [Theme details](docs/underwater-blue.md).

## Create a wallpaper

A scene is a self-contained folder with a `manifest.json`, an HTML page, its assets, and a preview. The SDK exposes settings, documented system information, pause/resume, and the performance profile. Imports validate the manifest, paths, and package limits.

- [Template format and SDK](docs/template-format.md)
- [Engine and Windows desktop integration](docs/wallpaper-engine.md)
- [Import, export, and examples](templates)

A visual template editor is planned; scenes are currently created using the SDK and template files.

**Share your creation:** community wallpapers are welcome! [Submit your wallpaper](https://github.com/Hytachi182/seeWallpapers/issues/new?template=template_submission.yml) with a ZIP and a screenshot, directly in your browser. No Git or fork required. The maintainer reviews it before publication; once merged, it appears in the app's **Online** catalogue. Read the [creation and sharing guides](docs/wiki/Home.md), or follow the [pull request route](CONTRIBUTING.md#create-and-share-a-wallpaper).

<p align="center">
  <a href="https://github.com/Hytachi182/seeWallpapers/issues/new?template=template_submission.yml"><img src="https://img.shields.io/badge/Share-Your%20wallpaper-8b7cff?style=for-the-badge" alt="Submit your wallpaper with a ZIP and screenshot" /></a>
  <a href="docs/wiki/Home.md"><img src="https://img.shields.io/badge/Read-Creator%20guides-292e40?style=for-the-badge" alt="Read the wallpaper creation and sharing guides" /></a>
</p>

## Develop

Requirements: Windows and the .NET 8 SDK. Inno Setup 6 is needed to build the installer. Node.js and Playwright are only used by scene generation and capture tools.

```powershell
git clone https://github.com/Hytachi182/seeWallpapers.git
cd seeWallpapers
dotnet restore seeWallpaper.sln
dotnet build seeWallpaper.sln
dotnet test seeWallpaper.sln
dotnet run --project src/SeeWallpaper.App
```

To build distributions:

```powershell
.\build\build-installer.ps1
.\build\build-portable.ps1
.\build\prepare-release.ps1
```

The pipeline has three stages: **1 - Prepare version** on a push to `devops`, **2 - Validate changes** for the prepared commit and pull requests, and **3 - Publish Windows release** after merging your single **devops into main** PR. Version and release notes are automatic; Windows downloads appear after packaging succeeds. Each run includes a status summary. A manual Windows release run produces artifacts without publishing. [Release procedure](docs/releasing.md).

<details>
<summary><strong>Architecture and validation</strong></summary>

| Project | Responsibility |
| --- | --- |
| `SeeWallpaper.App` | WPF interface and application composition |
| `SeeWallpaper.Core` | Contracts and models |
| `SeeWallpaper.TemplateEngine` | Catalog, validation, library, and packages |
| `SeeWallpaper.Engine` | WebView2, windows, and wallpaper lifecycle |
| `SeeWallpaper.System` | Displays and system measurements |
| `SeeWallpaper.Infrastructure` | Local configuration and logging |

The 1.2.0 baseline passed **22 .NET tests**, **23 installer checks**, and **28 ZIP checks** locally. Real loading was also verified on three monitors, including replacement, duplication, spanning, and DPI-context changes. Interactive desktop tests require `SEEWALLPAPER_DESKTOP_TEST=1` and do not run on CI runners. The 1.2.1 public release also passed the GitHub packaging workflow.

The English **1.3.0** edition passed **22 local .NET tests**, **25 installer checks**, and **28 ZIP checks**, including legacy shortcut cleanup and the English launcher filenames. Its screenshots were captured from the translated WPF interface.

The **1.4.0** Anime edition passed **27 local .NET tests**, **25 installer checks**, and **33 ZIP checks**. All five new scenes passed desktop/narrow rendering, customization, and pause/resume checks. Ninja Anime was also loaded on three real monitors, including replacement, duplication, spanning, and DPI-context changes.

Since **1.5.0**, the application automatically reconciles displays when they connect, disconnect, or change geometry. Monitor assignments use the Windows monitor device interface. Upgrading from earlier independent assignments requires selecting each monitor's wallpaper once; changing ports or docks can also require a new selection. Personal scenes and customization remain available.

Known limits: physical unplug/replug and dock/port acceptance remains pending; WebView2 installation on a Windows machine entirely without that runtime still needs clean-machine validation. GPU performance depends on hardware and the number of active scenes.

</details>

## Contribute

Have a scene idea or an improvement? [Request a feature](https://github.com/Hytachi182/seeWallpapers/issues/new/choose), [report a bug](https://github.com/Hytachi182/seeWallpapers/issues/new/choose), or read the [contribution guide](CONTRIBUTING.md).

If you enjoy seeWallpaper, a [star on GitHub](https://github.com/Hytachi182/seeWallpapers/stargazers) helps others discover the project.

> ☕ **Enjoying seeWallpaper?** Help keep new scenes and improvements coming: [buy Michael a coffee](https://buymeacoffee.com/hytachi182).

## Creator and license

**Designed and created by Michael Ruffenach.** This credit is also displayed on the app's **About** page.

Distributed under the [MIT license](LICENSE). Contributions are welcome under the [code of conduct](CODE_OF_CONDUCT.md). For a vulnerability, use [private reporting](https://github.com/Hytachi182/seeWallpapers/security/advisories/new) and read the [security policy](SECURITY.md).
