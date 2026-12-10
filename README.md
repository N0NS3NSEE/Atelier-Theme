# Halcyon

A modern, mobile-first SillyTavern UI extension with light and dark modes, avatar banners, custom header fonts, and per-character colors.

## Install

In SillyTavern open **Extensions → Install extension** and paste your repository URL, or copy this folder into SillyTavern's third-party extensions folder and refresh. The built files in `dist/` are included.

To rebuild from source:

```bash
npm ci
npm run build
```

## Theme options

Open **Chat Settings** to customize the look. Changes preview live and apply when you press **Save**.

- **Color mode:** Dark, Light, or Auto (follows your device). Dark is the default.
- **Accent:** the neutral default, seven presets, or any custom color.
- **Message banner:** shows each character's avatar as a header banner, with height, image focus, shade, and blur controls. Optional on your own messages.
- **Header font:** pick a Google Font preset, type any Google Font name, or point to your own font file (`.woff2`, `.woff`, `.ttf`, `.otf`) or font CSS link. Size, weight, italic, letter spacing, letter case, and color are adjustable.
- **Dialogue colors:** quoted text can follow each character's color (picked from their avatar automatically, or set by hand), the accent, or the plain text color. Your own name and dialogue color is configurable too.

Settings are stored under `extensionSettings.halcyon`.

## Layout support

The mobile shell activates at widths of 1000px and below. Supported through the mobile shell range, including the theme options above. Wider screens keep SillyTavern's native layout.

## License

Halcyon is a modified version of software originally written by RivelleDays and released under the GNU Affero General Public License v3.0. It is distributed under the same license; see `LICENSE.txt`. Modified 2026.
