# federicoroldos.github.io

My personal site: who I am, my work, what I do, Tandem, projects, education, CVs and a contact form. English at `/`, Spanish at `/es/`.

**Live:** https://federicoroldos.github.io/

## Stack

- [Astro](https://astro.build) 7, static output, TypeScript
- [GSAP](https://gsap.com) (ScrollTrigger, SplitText, DrawSVG) and [Lenis](https://lenis.darkroom.engineering) for smooth scroll
- Plain CSS with custom properties and container queries; no UI kit
- Fonts self-hosted with Fontsource: **Anybody** (variable, width axis 50 to 150) for display, **Host Grotesk** for text
- Images through `astro:assets` (AVIF and WebP, responsive sizes, lazy loading)
- Contact form posts to [FormSubmit](https://formsubmit.co/) (no backend)

## Run it locally

Requires Node 22.23.4 or newer.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs to dist/
npm run preview   # serves dist/
npm run check     # type check
```

## Where to edit

| What | Where |
| --- | --- |
| All copy, both languages | `src/i18n/en.ts`, `src/i18n/es.ts` (shape in `src/i18n/types.ts`) |
| Links, email, CV file names, ticker words, Tandem screen order | `src/i18n/profile.ts` |
| Section layout and styles | `src/components/*.astro` |
| Design tokens (colors, type, spacing) | `src/styles/global.css` |
| Motion | `src/scripts/motion.ts` |
| Menus, anchors, language switch | `src/scripts/ui.ts` |
| Contact form | `src/scripts/form.ts`, `src/components/Contact.astro` |
| SEO head, JSON-LD | `src/layouts/Base.astro` |

Big titles fill their width on one line using measured widths in `src/i18n/measure.ts`. If you change a section title, measure the new text (Anybody 900, uppercase, `wdth` 150, in em) and add it there; the build fails with a clear message if a title is missing.

## Assets and where they came from

- `public/cv/`: my CVs, 4 tracks (Backend, DevOps, Full-Stack, IT Technician = DataCenter files) in English and Spanish.
- `src/assets/tandem/`: Tandem screenshots, watch screens, preview images and Google Play badges (English and the official Spanish badge), downloaded from `tandemapp.uy/img`. Nothing is hotlinked at runtime.
- `src/assets/projects/`: So Full! promotional images.
- ASUR Conecta and ClariFi visuals are drawn in SVG (`src/components/AsurDiagram.astro`, `ClarifiVisual.astro`).
- `public/og-en.png`, `public/og-es.png` (1200x630) and the PNG favicons were rendered once from the site's fonts; `public/favicon.svg` is the FR monogram.

## Accessibility and motion

- Works without JavaScript: all content is in the HTML; motion only enhances.
- `prefers-reduced-motion`: no smooth scroll, no pinning or scrubbing, no intro.
- Skip link, visible focus styles, Esc closes the menus, and keyboard focus scrolls the horizontal projects track to the focused panel.

## Deploy

`.github/workflows/deploy.yml` builds with `withastro/action` and deploys with `actions/deploy-pages` on every push to `main`.

One-time setting: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
