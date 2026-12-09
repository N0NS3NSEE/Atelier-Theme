# Halcyon Theme for SillyTavern

A light **and** dark, mobile-first theme with avatar banners on messages, a fully customisable header font, per-character colours, and controls that stay out of the way until you need them. Pure CSS + JS, no build step.

## Install
- **From GitHub:** push this folder to a repo, then in SillyTavern open *Extensions → Install extension* and paste the repo URL.
- **Manually:** copy this folder to `SillyTavern/public/scripts/extensions/third-party/SillyTavern-Halcyon` (or `data/<user>/extensions/`), then refresh.

Open *Extensions → Halcyon Theme* to configure. Requires a current SillyTavern (uses `SillyTavern.getContext()`).

## What you can change
- **Look & colour:** Light / Auto / Dark, 8 palettes + any accent, surface tint, roundness, glass blur, panel opacity, background dim & blur.
- **Banner & header font:** banner height, focus, shade, blur, sharp/fast image; header font from presets, **any Google Font name**, or **your own font file/CSS URL**; size, weight, italic, spacing, case, colour, glow.
- **Text:** reading font, size, line height.
- **Messages:** card / frosted glass / flat, spacing, chat width, avatar shape & size, dialogue colour, your own colour.
- **Character colour:** picked automatically from each avatar, or set by hand per character.
- **Tuck-away controls:** message buttons on tap/hover, timestamps and message info on hover, auto-hide top bar, floating message box.
- **Looks & backup:** 6 built-in looks, save your own, export/import JSON, reset, and a custom CSS box.
- Quick light/dark switch lives in the wand (extensions) menu beside the message box.

## Notes
- Everything is scoped to `body.hv`; the master switch restores stock SillyTavern.
- "Sharp" banners load the full avatar image; switch to "Fast" on slow connections.
- Google Fonts need internet access. Custom font files work offline if hosted locally.
