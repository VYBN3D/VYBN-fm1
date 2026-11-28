# VYBN visual identity and psychedelic entrance: DeepAI Code handoff

Continue in the existing project:
- Project: `~/Projects/VYBN-fm1`
- Repo: `VYBN3D/VYBN-fm1`
- Branch: `vybn-dev`
- Use the existing DeepAI Code CLI/headless workflow on the Mac for coding. Desktop Commander is the bridge.
- Keep all changes local. Do not commit, push, publish, deploy, release, or flash hardware without explicit user approval.

## User's new direction

The VYBN landing page should open with a full-screen, interactive psychedelic art experience. The user wants a very intricate illustrated adult guy with his tongue sticking out in a goofy, nonsexual way. The visitor should drag or tap a small illustrated paper square (a visual metaphor for a tab) onto the character's tongue. On successful interaction, the art should animate into a transition and reveal the existing main VYBN page with the Emulator, Firmware, and Installer sections.

This is a fictional visual interaction only. Do not depict, promote, or instruct real-world drug use. Keep the artwork fully clothed, nonsexual, non-erotic, no nudity, no paraphernalia. The paper square can be a stylized abstract patterned paper tile; do not label it with a drug name or depict substance use. The intended effect is a playful surreal unlock animation.

The user provided this inspiration search link:
https://www.google.com/search?sca_esv=28b51f6c8d49fb11&sxsrf=AKL5yDiDFgTxUVAkT7R3FcaUfiDWHePDRA:1795882103390&udm=2&fbs=ACAhTvwdifjn2dKXmjtOfBxVFl_koHVe5RLSnJlTH2QYaq_YVdbYfq_upmJPcFgYr-v9gSRGLfhZKM6eChVwqczuQLDZdM_9mG0rqUn8URHko9g9Iwq_AA9fxR20VeoBAdWeUB2DdYo8Ap2zmFjiuOX_Egvb19z551_unNf1ZPoGqy7Sy4oPWaCM5vKrhYlAhuZ81EY-EZ8Fq-KINPeEcZ5uVPHXuGR9DA&q=psychedelic+art&sa=X&ved=2ahUKEwjtudKWhquYAxWPIUQIHfN1JXUQtKgLegQIHBAB&biw=1440&bih=754&dpr=2

## Visual direction

- Intricate visionary psychedelic poster illustration, not generic gradients.
- Deep midnight/black base with saturated magenta, electric cyan, acid-lime, ultraviolet, orange and iridescent jewel tones.
- Dense hand-engraved linework, mandalas, paisley, liquid organic shapes, cosmic geometry, ornate symmetrical halos, tiny stars and layered textures.
- Keep the central adult character readable at mobile sizes. Fully clothed in a patterned high-collar jacket.
- Character's tongue-out expression should read as silly/playful, not sensual.
- Add reduced-motion support and a clear "Skip intro / Enter VYBN" accessibility route. Remember whether the user has already completed the intro in the current browser session so it doesn't replay on every menu navigation. The user previously specified power-on/first-entry intro only, not on Home/menu navigation.
- Make the interaction usable by touch and mouse, keyboard accessible, and provide a fallback click-to-place interaction on mobile.
- Ensure the overlay does not block screen readers from the main page after completion.

## Art generation status

Image generation was attempted twice and rejected by automated guardrails. User clarified the request is nonsexual and simply a cartoon person eating a piece of paper. A revised prompt was also rejected, so do not keep retrying the same image prompt. Instead:
1. Ask the user to provide a reference image, or
2. Build a temporary CSS/SVG illustrated placeholder with original ornamental geometry while waiting for a user-approved art asset.
Do not misrepresent placeholder vector art as final custom illustration.
If a generated image is tried later, keep it explicitly nonsexual, fully clothed, comedic, and make the paper square a separate UI element, not part of the portrait.

## Emulator appearance requirement

The embedded emulator must not look like the stock FM-1 emulator page. Keep using the shared, real FM-1 WebAssembly emulator and actual VYBN .fwsc package. Do not fork/rebuild the emulator or fake its audio.

Create a VYBN visual skin/overlay around the emulator:
- VYBN-styled outer frame, panel, controls and toolbar.
- Custom visual button/control labels and surrounding layout where possible.
- A VYBN-themed control legend / quick-action strip and preset/scene identity treatment.
- The real emulator must remain fully usable, with its actual FM-1 controls and audio accessible.
- Do not place a decorative overlay over the emulator in a way that intercepts or disables controls.
- If the shared emulator exposes no supported styling API, build the custom shell around the iframe and make the iframe visually integrated; do not claim the iframe's internal buttons were reskinned. Investigate whether it supports documented URL parameters, CSS embedding, or postMessage before attempting anything invasive.
- Preserve the visible audio-unlock instruction: browser audio needs a user gesture (press Start/interact in emulator).

## Existing page and architecture

- Current page: `docs/index.html`
- Styles: `docs/vybn.css`
- Logo: `docs/assets/vybn-logo-white.png`; original source assets in `assets/branding/`
- Shared emulator: `https://joakimeriksson.github.io/fm1-emu/`
- Emulator repo: `https://github.com/joakimeriksson/fm1-emu`
- Page currently loads the exact built VYBN `.fwsc` using `docs/firmware/latest.json` and shared emulator parameters `package`, `name`, `embed=1`, optional `chip=uc25hq80`.
- Current sections on one page: `#emulator`, `#firmware`, `#installer`.
- External installer: `https://w0ts.github.io/optimist/webapp/installer/`
- Preserve GPL-3.0 and upstream SLOOP attribution.
- No successful VYBN firmware package exists yet; do not claim build-ready or hardware-verified.
- Current local working tree already contains earlier uncommitted VYBN work. Inspect `git status` and diffs before modifying; do not reset or discard anything.

## Implementation checklist

1. Inspect current page/CSS, existing tests and uncommitted diff.
2. Build entrance overlay as an independent accessible layer above the existing page. Do not delete or rewrite the emulator/firmware/installer sections.
3. Add separate draggable/tappable patterned paper-square UI element. Detect drop/tap on tongue target; on success play a short visual transition and reveal main page. No real drug references/instructions in page copy.
4. Add skip control, keyboard operation, reduced-motion fallback, mobile responsive layout, and session persistence so the intro does not replay on every in-page navigation.
5. Add VYBN shell around emulator, retaining iframe's actual pointer/touch/audio behavior. Research supported emulator embedding options first. Do not claim internal reskin if not possible.
6. Add tests for unlock flow, keyboard/touch fallback, skip, reduced motion, session behavior, and preservation of emulator package URL/audio permissions.
7. Run existing tests and `git diff --check`.
8. Report exactly what works and what remains blocked by missing art, toolchain, or browser validation.

## Approval boundaries

Work locally only. User has not approved committing, pushing, Pages deployment, releases, or device flashing. Ask before any of those actions.


## SUPERSEDING DESIGN UPDATE (latest user direction)

This update replaces the earlier tongue-out character / paper-square / tab interaction concept entirely.

The first page should simply be an immersive psychedelic-art intro overlay placed above the existing VYBN landing page. Use the user's supplied psychedelic-art reference search as visual inspiration:
https://www.google.com/search?udm=2&q=psychedelic+art

Design:
- Full-screen, visually rich psychedelic artwork with intricate organic patterns, vivid layered colors, flowing geometry, surreal/cosmic details and a distinctive underground electronic-music poster aesthetic.
- Treat this as an art-directed visual identity, not a literal recreation of any one reference image.
- No character, tongue, paper square, tab, drug-use action, or simulated consumption interaction.
- A simple, tasteful "ENTER VYBN" / "EXPLORE" control is the only required interaction. It can glow, pulse, or subtly react to pointer/touch.
- On click/tap/keyboard activation, animate the artwork away (fade, dissolve, or geometric morph) to reveal the existing single-page VYBN site with Emulator, Firmware and Installer sections.
- Include a clear skip/enter control, keyboard accessibility, mobile layout, and reduced-motion support.
- Preserve session behavior so the intro does not replay on every in-page navigation. Keep the underlying sections and all existing emulator functionality intact.

Emulator styling requirement remains unchanged: create a custom VYBN-themed shell/visual treatment around the actual shared FM-1 WebAssembly emulator, while retaining its genuine controls, touch/pointer interaction, and audio. Do not falsely claim internal iframe controls have been reskinned if the emulator does not expose a supported way to do that.

When implementing, treat this superseding update as authoritative over the earlier interaction concept in this document.
