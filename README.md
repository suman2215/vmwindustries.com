# vmwindustries.com

This is the website of VMW Industries Ltd. It is a static, one-page site served by GitHub Pages from the `main` branch, with no build step.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: all copy, structured data (JSON-LD), meta tags |
| `styles.css` | All styles. Light and dark themes are CSS custom properties at the top. |
| `theme-init.js` | Runs before paint to apply a saved theme choice |
| `script.js` | Theme toggle, mobile menu, product carousel, enquiry form |
| `404.html` | Page shown for unknown URLs |
| `fonts/` | Self-hosted Big Shoulders Display and Hanken Grotesk (SIL Open Font License) |
| `assets/img/` | WebP product images and wordmark |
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

## Yearly upkeep

- Update the `Expires:` date in `.well-known/security.txt`. It must stay less than a year ahead.
- Update `<lastmod>` in `sitemap.xml` whenever the page content changes.
