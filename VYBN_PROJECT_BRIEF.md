# VYBN FM-1 Project Brief

## Identity and source

- Firmware/product name: **VYBN**.
- GitHub repository: `VYBN3D/VYBN-fm1`.
- Hardware target: the original **M-VAVE FM-1** groovebox, not VIBE FM hardware.
- Firmware foundation: upstream [`isod89/sloop-fm1`](https://github.com/isod89/sloop-fm1), retained as the `upstream` Git remote.
- The previous VIBE FM SDK work is preserved in the `archive-vibe-sdk` branch; it is not the firmware foundation.
- Preserve GPL-3.0 licensing, upstream copyright notices, required third-party attributions, and clear notices identifying VYBN modifications.

## Core rule: preserve the instrument

VYBN must retain the existing FM-1 sound engine, synthesis engines, effects, sequencer, projects, presets, samples, storage formats, USB/MIDI behavior, and existing physical button/knob mappings unless a change is explicitly designed and tested. The original settings/menu and HOME behavior remain available. The visual work must not destabilize audio timing, controls, storage, or firmware recovery.

## Boot and performance visuals

1. On a true power-on, show the VYBN logo as the boot identity.
2. Fade/morph from the logo through a psychedelic transition into the active preset's own startup/performance scene.
3. Run that intro only on power-on. Returning Home or moving between ordinary menu pages must not replay it.
4. Provide a way to skip or shorten the intro, and keep animation timing smooth and light enough for FM-1 hardware.
5. The default performance world features an animated illustrated adult character with expressive, music-reactive behavior. Keep the art stylized and suitable for the instrument's small display.
6. Give each preset a distinct psychedelic scene/world, not merely a different color tint on one static loop.
7. Animate from real available instrument/audio state: note events, note pitch, velocity/loudness, envelopes, modulation/LFO, filter/effects, track activity, and other reliable parameters. Do not fake reactivity with an unrelated looping animation.
8. Keep visuals graceful when the synth is idle and ensure audio processing remains the priority.

## Existing interface and controls

- Preserve all original FM-1 buttons, knobs, shortcuts, and mappings.
- HOME continues to open the original main settings/menu.
- Visual overlays must not consume or remap controls that belong to the original firmware.
- Keep display bounds, frame time, and memory use within the actual FM-1 hardware limits.

## Three coordinated VYBN experiences

### 1. VYBN Emulator

A browser-based FM-1 emulator with VYBN branding, interactive controls, preset switching, and animated scenes. Clearly label simulation-only behavior and do not claim hardware fidelity until validated against the real FM-1.

### 2. VYBN Firmware

The actual customized FM-1 firmware, with versioned builds, source, tests, and release notes. A build is not called flash-ready until it compiles through the supported toolchain, passes the relevant host tests, and has been tested on physical FM-1 hardware.

### 3. VYBN Installer

A guided installation experience with device detection where supported, firmware selection, clear prerequisites, flashing instructions, progress/error feedback, and recovery guidance. Preserve a safe path back to stock firmware where upstream-supported procedures allow it.

Present the three experiences through one cohesive VYBN landing page/repository site.

## Engineering and validation requirements

- First map the FM-1 hardware/display dimensions, graphics primitives, boot path, render loop, button scan, audio callback, and preset/engine data structures before implementing visual changes.
- Treat the upstream firmware's audio real-time constraints as hard requirements. No blocking work, heap allocation, file/network access, or expensive animation calculations in audio-critical paths.
- Prefer precomputed/lightweight visual math, bounded memory, and frame-rate throttling where needed.
- Add host tests for boot-state transitions, animation lifecycle, HOME behavior, visual bounds, and audio-state-to-visual mapping.
- Run the upstream regression and web tests wherever the available build prerequisites permit. Record any unavailable proprietary/vendor toolchain dependencies explicitly.
- Never flash a device, publish a release, or deploy a site without explicit user approval.

## Branding asset

The user's existing VYBN mark was found on the Desktop as `boot logo vybn.bmp` (640×480). Repository copies live in `assets/branding/`:

- `vybn-logo-original.bmp`: original source file, retained unchanged.
- `vybn-logo.png`: PNG conversion of the original.
- `vybn-logo-transparent.png`: black transparent-background derivative.
- `vybn-logo-white.png`: white transparent-background derivative for dark boot screens and overlays.

Use the existing mark as the primary identity. Any newly drawn logo should be a refinement based on this mark, not an unrelated replacement.

## Initial implementation order

1. Audit upstream FM-1 architecture and document hardware/render constraints.
2. Establish VYBN branding and a clean baseline without changing sound behavior.
3. Add a power-on-only logo/transition state machine, preserving the original HOME/menu path.
4. Connect visual animation to real instrument state with a low-cost interface.
5. Add preset-specific scenes and the default character scene.
6. Build and validate the browser emulator, landing page, and installer as separate but coordinated experiences.

## Confirmed upstream architecture notes (initial source audit)

- The FM-1 display is **240×240**. The drawing canvas is intentionally bounded to 240×124 pixels and the existing renderer draws large visuals in two 120-row passes.
- `firmware/src/main.c` calls `sloop_splash()` once during the cold-start initialization path, before the normal UI/audio loop. It currently holds the splash for about 900 ms, then clears the screen. This is the natural integration point for the VYBN power-on-only logo/transition sequence.
- `firmware/src/splash.c` already implements a compact generated logo format (16-colour palette plus RLE) and bounded canvas drawing. The VYBN logo should be converted to an equivalent compact format, not decoded as a full PNG on the device.
- `firmware/src/ui_vis.c` already contains twelve full-screen visualizer styles. It renders in the main loop every other frame, in two bounded bands, outside the audio-critical path.
- Existing visualizer inputs already include the 512-sample left/right scope buffers, four track peaks, note-start events and note pitches, kick hits, and transport timing. This is a strong foundation for genuine audio-reactive scenes.
- `firmware/src/voice.c`, `audio.c`, and `fx.c` provide the signal taps. Keep visual work in the UI/main-loop path and preserve the audio ISR's real-time constraints.
- Current SLOOP HOME behavior is nuanced: holding HOME opens/closes the settings menu; a short tap from the TRACKS screen toggles the full-screen visualizer; a subsequent tap returns to TRACKS. Preserve the existing button mapping unless the product brief explicitly changes this behavior.
- The upstream 2.8.5 source includes explicit support for both the Puya P25Q80 and UC25HQ80 flash IDs. Keep that compatibility and recovery behavior intact.

## Baseline checks on the current upstream source

- `node web/test_web.mjs`: passed.
- Generated `felucca_tables.h`, `felucca_fm6.h`, and `felucca_font.h` successfully.
- Host tests passed: storage, recovery/boot guard (including UC25HQ80 flash handling), arranger, font rendering, MIDI UART, and encoder/button timing.
- Full firmware build and complete `tests/run_tests.sh` are not yet available: Docker, the JieLi toolchain, and the AC79 SDK are not installed on this Mac. Do not download/install these large build dependencies until the project is ready for a full firmware build and the storage impact is reviewed.

## Local implementation update (2026-11-28)

### GitHub Pages structure (local, not deployed)
- Replaced the old docs/index.html installer redirect with a VYBN-branded landing page linking the three product areas.
- Added docs/emulator/, docs/firmware/, and docs/installer/ status pages, plus shared docs/vybn.css and the white VYBN logo asset.
- Added the current browser editor/preview files under docs/webapp/editor/ so the emulator page's launch link resolves in the Pages tree. The page clearly labels this as a browser editor/preview prototype, not a complete or cycle-accurate FM-1 emulator.
- The installer page intentionally does not offer flashing while no VYBN firmware package has been built and validated.
- Updated web/make_site.py so future generated site output preserves/copies the VYBN Pages landing and route pages rather than replacing the landing page with the upstream installer redirect.
- Pages content and routes are local only. No GitHub Pages deployment or push has been performed.

### Firmware boot identity (local source changes)
- Added tools/gen_vybn_logo.py, which reads assets/branding/vybn-logo-white.png, crops the visible alpha bounds, fits it into a 240x188 black canvas, quantizes to a fixed 16-shade grayscale palette and emits the same compact RLE header format expected by the existing splash renderer.
- Updated tools/build.py to generate the boot header from the VYBN logo while keeping the existing generated-header interface and the original tools/gen_logo.py available for its original asset-generation purpose.
- Updated firmware/src/splash.c to identify the splash as VYBN and show “FM-1 GROOVEBOX” instead of “based on felucca”. The original one-time cold-start splash call, display bounds, renderer and boot flow remain intact.
- Generated build/gen/sloop_logo.h locally: 240x188, 5,590-byte RLE stream. Validation decoded the run lengths to exactly 45,120 pixels with non-empty visible logo pixels. Generated build artifacts remain ignored/local.

### Validation update
- node web/test_web.mjs: passed (“web tests passed”).
- tests/ui_pages_test.c compiled and ran against the new generated VYBN splash header: passed, including the existing HOME/menu and all 12 visualizer tests.
- tools/gen_vybn_logo.py and web/make_site.py passed Python syntax compilation.
- All four Pages routes passed local relative-link checks; the emulator launch target exists in docs/webapp/editor/.
- git diff --check passed.
- sh build.sh was attempted and stopped before compilation because the JieLi toolchain is absent at ~/.jieli/toolchain. No large toolchain or SDK downloads were started. Full firmware build and physical FM-1 validation remain outstanding.
- The full host regression runner still requires a built build/felucca.fwsc package. The focused UI/splash host test was built and run independently using the existing lightweight host compiler and generated headers.


### Single-page VYBN hub and automatic web build (local, not published)
- Replaced the three separate top-level Emulator/Firmware/Installer status pages with one docs/index.html hub. The header navigation and hero links jump to #emulator, #firmware and #installer sections on the same page.
- Embedded the existing browser editor in the Emulator/Studio section. It is explicitly described as a simulated-device editor/audio-preview experience, not a full cycle-accurate firmware emulator. The CI workflow now compiles the browser audio WASM from the same firmware DSP sources so audio preview updates alongside firmware changes.
- The Firmware section reads docs/firmware/latest.json at runtime and exposes a download only when a successful build has generated a package, version and SHA-256. The build script names the package vybn-X.Y.fwsc and refreshes the service-worker cache stamp from the current package bytes.
- Added .github/workflows/pages.yml: on a push to main (or manual dispatch), GitHub Actions installs the JieLi toolchain and AC79 SDK in the runner, builds firmware, builds the browser DSP/WASM preview, runs the regression suite, generates the matching Pages assets and deploys the docs/ artifact. Failed build/tests stop before deployment. This is configured locally only; no commit, push, Pages configuration change or deployment has been made.
- Added VYBN_VERSION with initial development version 0.1. The release build will identify as FM-1_901 and be labeled beta by the existing build system.
- Installer section links to the existing Optimist community workbench (which documents custom .fwsc installation) and the upstream SLOOP installer as a reference. The page states package compatibility must be confirmed before flashing; VYBN does not build its own flasher.
- Removed the old standalone docs/emulator/ and docs/installer/ status pages and the old docs/firmware/index.html route. The unrelated upstream SLOOP 2.8.5 package was removed from docs/firmware/ so it cannot be mistaken for a VYBN build.
- web/make_site.py now preserves the VYBN hub/brand assets without overwriting generated webapp or firmware output. This fixed a service-worker cache bug found by the site tests.

### Validation update (2026-11-28)
- python3 tests/site_test.py passes, including the one-page navigation, dynamic firmware metadata, external installer links, package naming, and service-worker version/hash refresh.
- python3 tools/gen_vybn_logo.py build/gen/sloop_logo.h passes and generates a 240x188 VYBN splash image as a 5,590-byte RLE stream.
- python3 -m py_compile for the changed Python scripts and git diff --check pass.
- Full local target firmware build is unavailable: Docker, the JieLi toolchain and AC79 SDK are absent. No toolchain/SDK downloads were started; Mac free disk space was about 21 GB. The GitHub Actions runner is intended to supply those build dependencies after the user approves publishing the branch.
- Physical validation has not started. Two FM-1 units are available for the planned test stage.
- The full web test suite completed successfully (web tests passed; site generation/offline cache tests passed). The standalone firmware UI host test also passed with FELUCCA_LOGO_TEXT=1, validating the compact VYBN wordmark fallback and existing HOME/menu/visualizer behavior.


### Shared FM-1 WebAssembly emulator integration (local, not published)
- Research confirmed fm1.designburgapps.com is the FM-1 Firmware Hub catalogue (now redirects to thefirmwarehub.com), not the emulator itself. The shared browser emulator is joakimeriksson/fm1-emu, MIT-licensed, with a hosted FM-1 page and documented `?package=URL&name=Name&embed=1` support. It runs the actual `.fwsc` update package unchanged in a WebAssembly model of the FM-1 CPU, board, screen, controls, flash and audio.
- Replaced the mock/editor iframe in the main Emulator section with an iframe that is populated from `docs/firmware/latest.json`. The page builds an absolute URL to its own VYBN `.fwsc`, then passes that URL to the shared emulator with the VYBN version and embed mode. This makes the emulator and firmware download use the exact same build artifact. A separate editor link remains available.
- The iframe grants browser audio and MIDI permissions. The page explains that the user must press Start / interact to unlock browser audio; it does not promise autoplay. The emulator keeps its virtual flash in browser storage, separate from a physical FM-1. A selector supports the original Puya flash and newer UC25HQ80 units; identify the chip on each of the two physical FM-1s before choosing the matching model.
- No separate FM-1 CPU / hardware emulator or second sound engine is being built. The firmware remains a normal target `.fwsc`; the shared emulator's existing WebAssembly engine executes it. The optional editor preview remains a distinct utility.
- Added an automated CI smoke test using the upstream `fm1-live` release (v0.5.1): boot the exact VYBN package, send a chord through the emulator's scripted input, and require a generated panel capture before the Pages deployment can proceed. This is in addition to the existing firmware regression tests.
- `tests/site_test.py` now verifies the shared emulator URL, package/name/embed parameters, iframe permissions and removal of the mock iframe. Site tests pass.
- The VYBN build is still not available as a local `.fwsc` because the Mac lacks the JieLi toolchain and AC79 SDK. The hosted iframe stays on a clear placeholder until CI produces a successful package. No changes have been committed, pushed, deployed or flashed.
- The emulator page links to the Firmware Hub catalogue and the shared emulator source. The supplied fm1.designburgapps.com address currently redirects to the Firmware Hub site.
- Validated the pinned upstream fm1-live 0.5.1 macOS Apple-silicon binary locally against the preserved SLOOP 2.8.5 package: it booted, accepted a scripted C-major chord, produced an LCD capture, and reported a nonzero audio peak (188). The CI smoke test now creates its output directory and requires both the LCD capture and a nonzero audio peak from the exact VYBN package before deployment.
- Added `tests/emulator_embed_test.mjs`, which executes the landing page release-loader in a mocked browser DOM and verifies the package URL, version, embed/audio permissions, download link and UC25HQ80 chip switching. It passes locally and is part of CI.
