# VYBN iOS Emulator Experience

## Goal
Make the real FM-1 WebAssembly emulator comfortable to use on iPhone/iPad. When the user enters Play mode on iOS, present an immersive, locked-to-the-emulator pseudo-fullscreen layout, optimized for landscape. Keep the actual shared FM-1 emulator iframe and its real firmware/audio behavior intact.

## Existing integration
- Main page: `docs/index.html`
- Styles: `docs/vybn.css`
- Emulator shell: `#emulator-shell`
- Frame wrapper: `#emulator-frame-wrap`
- Actual cross-origin emulator iframe: `#emulator-frame`
- Frame URL is built in the page script with `package`, `name`, `embed=1`, and optional `chip` query parameters.
- Existing iframe permissions include autoplay, MIDI, and fullscreen. Preserve them.
- Inspect the Pages generation workflow and tests before changing files; the hosted site is built from this repository's existing source/build pipeline.

## Requested experience
1. Add a clear, touch-friendly **Play fullscreen** / **Exit fullscreen** control associated with the emulator.
2. On iOS/iPadOS, entering Play mode should expand the emulator shell to a fixed, viewport-filling presentation, hide surrounding page navigation/content, remove page scrolling/bounce while active, and keep the iframe sized to the available screen area.
3. Optimize the emulator view for landscape. Detect portrait orientation and show a tasteful, accessible rotate-device overlay/instruction. Re-evaluate on orientation and viewport changes; remove the prompt when landscape is detected.
4. Use safe-area insets (`env(safe-area-inset-*)`), `100dvh` with robust fallbacks, and `visualViewport` sizing where useful. Account for Safari's changing browser chrome and iPhone notches/home indicator.
5. On browsers that support the Fullscreen API and Screen Orientation API, request fullscreen and `screen.orientation.lock('landscape')` only from the user's tap; handle rejection gracefully. Provide a reliable exit path (button and Escape where applicable).
6. iOS Safari does not consistently support a true document fullscreen/orientation lock for ordinary web pages. Do not claim that physical rotation can be forced. Use best-effort pseudo-fullscreen plus clear rotate guidance. Add appropriate iOS home-screen/PWA metadata and manifest hints only if they fit the current Pages architecture; do not promise iOS honors manifest orientation.
7. Keep the regular desktop/tablet page unchanged outside Play mode. Do not alter the emulator firmware URL, iframe origin, audio/MIDI permissions, chip selector, or package-loading behavior.
8. Ensure controls remain accessible: visible focus, labels/ARIA state, adequate touch targets, reduced-motion support, and no keyboard trap. Do not intercept touch/pointer events intended for the iframe.

## Tests / validation
- Add focused automated tests for entering/exiting immersive mode, iOS detection, portrait rotate prompt, landscape dismissal, resize/orientation updates, and preserving the real iframe permissions/package URL.
- Run the existing emulator embed, intro, site, and full regression tests. Avoid weakening or skipping the existing long soak test.
- Check a narrow iPhone viewport in portrait and landscape using available browser automation. Clearly report which behaviors cannot be verified without a physical iPhone/Safari.
- Keep changes local. Do not commit, push, deploy, publish, or flash hardware without the user's explicit approval.

## Implementation direction
Prefer a small, isolated controller around the existing emulator shell rather than rewriting the page. Use a CSS class on the document/body for immersive mode and restore all modified scroll/overflow state on exit. If the browser refuses native fullscreen or orientation locking, remain in pseudo-fullscreen and show the rotate guidance rather than failing the Play action.
