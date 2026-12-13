# Federico Roldós

Personal site in [Spanish](https://federicoroldos.github.io/) and [English](https://federicoroldos.github.io/en/). It covers my work, projects and education, with downloadable résumés in both languages.

## Run locally

Open [index.html](index.html) in a browser or serve the repository from its root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost](http://127.0.0.1:8000/). The site runs directly from HTML, CSS and JavaScript.

## Editing

- [index.html](index.html) and [en/index.html](en/index.html) contain the Spanish and English pages. Keep project details, dates and links in sync.
- [style.css](style.css) controls layout, photo colors, responsive crops and animations.
- [script.js](script.js) handles navigation, landscape transitions, project dialogs, the globe and the optional lo-fi soundtrack.
- [assets](assets/) contains the photographs, project images, PDFs, sharing cards, fonts and map data. [Credits and licenses](assets/licenses/) include the sources of the three 4K landscapes.
- [favicon.svg](favicon.svg) is the primary site icon.

## Publishing

GitHub Pages serves the root of the `main` branch. Merging reviewed changes into `main` publishes them. There is no build step.
