# vmwindustries.com

This is the website of VMW Industries Ltd. It is a static, one-page site served by GitHub Pages from the `main` branch, with no build step.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: all copy, structured data (JSON-LD), meta tags |
| `styles.css` | All styles. Light and dark themes are CSS custom properties at the top. |
| `theme-init.js` | Runs before paint to apply a saved theme choice |
| `script.js` | Theme toggle, mobile menu, product carousel, enquiry form, and all scroll and hover motion |
| `404.html` | Page shown for unknown URLs |
| `fonts/` | Self-hosted Big Shoulders Display and Hanken Grotesk (SIL Open Font License) |
| `assets/img/` | WebP product photos and wordmark |
| `assets/line/` | 3D-rendered illustrations: battery parts, waste and recovered metals, the five conveyor stages |
| `assets/icons/`, `favicon.ico`, `site.webmanifest` | Browser and home-screen icons |
| `assets/og/vmw-og.jpg` | Preview image used when the link is shared (1200 × 630) |
| `robots.txt`, `sitemap.xml` | For search engines |
| `.well-known/security.txt` | Where to report security problems |

## Preview locally

```
python -m http.server 8743 --bind 127.0.0.1
```

Then open http://127.0.0.1:8743/. Opening `index.html` straight from disk will not work, because the security policy blocks `file://` scripts.

## Rules that keep the site secure

Every page carries a strict Content-Security-Policy in a `<meta>` tag, because GitHub Pages cannot send security headers. When you edit:

- **No inline code.** Don't use `<script>` blocks (JSON-LD is fine), `style="…"` attributes, `<style>` blocks or `onclick=` handlers. Put CSS in `styles.css` and JavaScript in `script.js`.
- **No HTML strings in JavaScript.** Trusted Types blocks `innerHTML` and similar. Build elements with `createElement` and `textContent`.
- **No third-party resources.** Fonts, images and scripts must be files in this repository. Adding analytics, a chat widget, a map embed or Google Fonts means editing the CSP in `index.html` and `404.html` on purpose.
- **Every committed file is public.** GitHub Pages serves the whole repository, dotfiles included, so keep client originals and notes out of git (see `.gitignore`).

If another site puts the page in a frame, `theme-init.js` hides it, which defends against clickjacking. GitHub Pages can't send the `frame-ancestors` header that would block framing outright.

## How the motion works

The stylesheet's base rules are a complete, still page. `script.js` adds the class `anim` to `<html>` only when the visitor's system allows motion, and that class turns on every scroll effect. With JavaScript off, or with reduced motion on, the page shows the same content without moving.

- **Teardown (`.tear`)**: the battery is five transparent images with the same frame. All were rendered with one flat (orthographic) camera, so sliding them up and down looks like real parts separating. If you replace one, keep the 1000 × 900 frame and the same camera.
- **Vision line (`.line`)**: five 1400 × 900 images that join edge to edge into one conveyor. The section pins and scrolls sideways at every size. On phones and upright tablets (`.is-narrow`) it stops at each machine, and the words change over in one fixed place underneath. If the words can't fit on the screen it falls back to a normal list.
- **Waste-to-metal pictures (`.swap`)**: each card holds two images. Hover, tap or the keyboard switches between them. On touch screens the switch also plays by itself as a card scrolls to mid-screen, until the visitor taps that card.
- **Other hover effects on touch screens**: tapping the pack illustration opens it up, tapping an engraving photo zooms in where you tapped, and the pack at the front of the carousel lifts as it reaches mid-screen.
- **Phone toolbars**: scroll progress is measured from the pinned element, not the window, so nothing jumps when the address bar hides. The conveyor's layout (`.is-narrow`, `.is-low`) is chosen from the height with the toolbar showing, for the same reason. Keep `unpinned` in `script.js` identical to the matching media query in `styles.css`.
- **Our pack (`.build-frame`)**: works like the teardown, in reverse. Frame: 900 × 1000.

The pictures in `assets/line/` are illustrations, not photographs of VMW's plant. Replace them with real photographs of the works when you have them.

## Yearly upkeep

- Update the `Expires:` date in `.well-known/security.txt`. It must stay less than a year ahead.
- Update `<lastmod>` in `sitemap.xml` whenever the page content changes.
