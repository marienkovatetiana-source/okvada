# Okvada

A website for Okvada, a Lithuanian road freight company: full truck loads and groupage across Europe, own Mercedes-Benz fleet, head office in Kaunas and a service point in Germany.

This is a real project for a real client. The repository keeps the original version as designed and built, before any content updates by the client.

**My role:** UI design in Figma and front-end development, from layout to a working static site.

**Live demo:** https://okvada.vercel.app/

## Screenshots

Full-page captures of the five main pages (desktop 1440 and mobile 375) are in [`docs/screenshots/`](docs/screenshots/).

| Home | Services | About | Careers | Contact |
|---|---|---|---|---|
| ![Home 1440](docs/screenshots/index-1440.webp) | ![Services 1440](docs/screenshots/services-1440.webp) | ![About 1440](docs/screenshots/about-1440.webp) | ![Careers 1440](docs/screenshots/careers-1440.webp) | ![Contact 1440](docs/screenshots/contact-1440.webp) |
| ![Home 375](docs/screenshots/index-375.webp) | ![Services 375](docs/screenshots/services-375.webp) | ![About 375](docs/screenshots/about-375.webp) | ![Careers 375](docs/screenshots/careers-375.webp) | ![Contact 375](docs/screenshots/contact-375.webp) |

## Pages

Home, Services, About, Careers, Contact, Thank you, Legal notice, Terms of carriage, Privacy policy, 404.

## What is inside

- **Design system in code.** Colours, type, spacing, radii, shadows, motion and z-index are CSS custom properties in `src/css/tokens.css`. Components (buttons, arrow links, form fields, cards, accordion, cookie banner, menus) share one hover, focus and disabled system.
- **Responsive.** Mobile first: 320–767 mobile, 768–1199 tablet, 1200 and up desktop. The content container stops growing at 1440.
- **Motion with restraint.** Reveal on scroll, section overlap and a stacked card list on desktop, auto-advancing tabs. All of it is off for `prefers-reduced-motion`.
- **Accessibility.** Semantic landmarks, visible `:focus-visible`, dialogs with focus trap and Esc, labelled icon buttons, form errors tied to fields.
- **Performance.** No frameworks, self-hosted fonts (woff2, `font-display: swap`), WebP images with `srcset` and `sizes`, explicit image dimensions so the layout does not jump.
- **SEO basics.** Canonical links, Open Graph and Twitter tags, favicons, `robots.txt`, `sitemap.xml`, JSON-LD (Organization, LocalBusiness).
- **Older browsers.** Fallbacks for `color-mix`, container query units and `svh`.

## Key decisions

- **Tokens instead of raw values.** Every colour, size, radius, shadow, duration and z-index comes from a named token in `src/css/tokens.css`; no colour is written outside that file. Why: a design change is made in one place, and the layout stays consistent across ten pages.
- **Motion kept short and optional.** One easing and four durations, a fixed list of effects, no parallax, no counters. Desktop-only effects (section overlap, stacked cards) switch off on smaller screens and for `prefers-reduced-motion`. Why: movement should support reading, not compete with it.
- **Mobile first, simplified tablet.** The layout is built for 375, then widened. Tablet reuses the desktop blocks with fewer columns, and heavier effects start at 1200. Why: the small screen is the hardest case, so solving it first keeps the content focused, and one simple tablet layout is easier to keep correct than a third design.
- **Plain HTML, CSS and JS.** No runtime framework. Why: the pages are easy to read and port into a CMS theme later, and nothing has to hydrate before the content shows.

## Result

- 10 pages, about 7,600 lines of CSS and 1,200 lines of JS, no runtime dependencies (Lighthouse and puppeteer-core are dev-only tools).
- Home loads about 12.5 kB of gzipped CSS and 7.7 kB of gzipped JS, before images and fonts.
- Fonts are self-hosted (five woff2 files, about 117 kB) and photos are WebP with two sizes each.
- Page heights were compared at 375 and 1440 after each change, so edits do not shift the layout.
- **Lighthouse** (3 Dec 2026, production build served with `npm run preview`, headless Chrome, median of three runs):

| Page | Mobile performance | Desktop performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| Home | 96 | 100 | 100 (97 desktop*) | 100 | 100 |
| Services | 97 | 100 | 100 | 100 | 100 |
| About | 96 | 100 | 100 | 100 | 100 |
| Careers | 99 | 100 | 100 | 100 | 100 |
| Contact | 96 | 100 | 100 | 100 | 100 |

  Layout shift is 0 and blocking time is 0 ms on every page. Mobile LCP is 2.3–2.9 s on Lighthouse's simulated slow 4G. \* On desktop Home the audit caught the "What we carry" card stack in the middle of its dimming effect, where inactive rows are intentionally faded.

## Stack

Plain HTML, CSS and JavaScript. Vite is used only to bundle and minify; there is no runtime framework.

## Run locally

```bash
npm install
npm run dev      # development server
npm run de       # rebuild the German pages in src/de/
npm run build    # rebuild src/de/, then production build into dist/
npm run preview  # serve dist/ locally
npm run check    # automatic test of all pages (EN and DE) at 320–1920 px, see below
```

`npm run check` rebuilds the site, verifies that header, mobile menu, cookie banner and footer are identical on all English pages, and opens every page in headless Chrome at 320, 375, 768, 1024, 1199, 1200, 1440 and 1920 px, in English and German, in these states: first visit with the cookie banner, cookie settings, mobile menu, and the Contact form with errors. It reports anything sticking out of the screen, horizontal scroll, console and network errors, broken images and links, duplicate ids, buttons without a name, missing `alt`, and headings that leave a single word on the last line. Errors fail the run; widow words are warnings.

Checks (Chrome is used from `CHROME_PATH`, default is the macOS install):

```bash
npx lighthouse http://localhost:4173/index.html --preset=desktop   # run npm run build and npm run preview first
node tools/screenshots.mjs                                         # refresh docs/screenshots/
```

## Structure

```
src/
  index.html, services.html, about.html, ...   pages
  de/       German pages (generated)
  css/      tokens, base, components and one stylesheet per page
  js/       main.js (shared) and home.js import from modules/ and home/; i18n.js holds all script strings
  assets/   icons sprite, fonts, images, map graphics
  robots.txt, sitemap.xml
tools/      German page generator and its dictionary, automated checks, screenshots
docs/       screenshots
```

## Publishing

A push to `main` runs `.github/workflows/pages.yml`: it builds the site and deploys `dist/` to GitHub Pages (repository setting Pages → Source = GitHub Actions). Only the built site is published, not the sources.

The live demo is hosted on Vercel, which runs the same `npm run build`. `vercel.json` adds the trailing slash to folder addresses such as `/de`.

## Notes

- This is a design and front-end showcase. The contact form validates and shows its states (sending, error, failed, success) but does not send anything.
- The German version (`src/de/`) is generated from the English pages with `npm run de`. The texts have passed a native review; both versions are linked with `hreflang` and listed in `sitemap.xml`, which is generated by the same script. `npm run build` runs it first.
- Cookie and analytics settings are interface only; no analytics are loaded.
