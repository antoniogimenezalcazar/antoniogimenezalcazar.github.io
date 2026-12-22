# antoniogimenezalcazar.github.io

Personal academic website of **Antonio Giménez Alcázar** — PhD candidate in astrophysics at the Instituto de Astrofísica de Andalucía (IAA-CSIC), Granada.

Live at <https://antoniogimenezalcazar.github.io>

## What it is

A static site. No build step, no dependencies, no framework.

```
index.html    content and structure
data.html     data and utilities page (its header and footer are copies of index.html)
tables/       data tables offered for download on data.html
404.html      shown for any unknown path
style.css     design system and responsive layout
script.js     theme toggle, star field, parallax, filter strips, active nav, lightbox
images/       photos used in the hero, talks and outreach sections
favicon.*     tab icon: the [O III] doublet, 1:3 (plus apple-touch-icon.png)
.nojekyll     tells GitHub Pages to serve the files as-is
```

## Publishing it

Create a repository on GitHub named exactly `antoniogimenezalcazar.github.io` — the name
is what makes it a user site served from the domain root.

Create it **completely empty**: no README, no .gitignore, no licence. If you tick
any of those boxes GitHub makes a commit of its own and the push below is
rejected as non-fast-forward.

Then:

```bash
git remote add origin https://github.com/antoniogimenezalcazar/antoniogimenezalcazar.github.io.git
git branch -M main
git push -u origin main
```

A user site publishes from the default branch automatically, so there is usually
nothing else to do — the first build takes a minute or two. If it does not appear,
check **Settings → Pages → Source → Deploy from a branch**, branch `main`,
folder `/ (root)`.

## Updating it

Edit `index.html` and push. Everything is plain HTML — publications, talks and
timeline entries are literal markup, so adding one means copying the block above
it and changing the text.

Publications and talks are grouped by year. A new paper goes inside the
`<ol class="pubs">` of its year (copy a whole `<div class="yr-group">` for a
new year). Add `mine` to the class for papers you lead or co-lead:

```html
<li class="pub">
  <h4 class="pub-title">Title of the paper</h4>
  <p class="pub-meta"><b class="me">Giménez-Alcázar, A.</b>, Coauthor, B., et al. · <i>Journal</i> <b>vol</b>, page</p>
  <p class="pub-links"><a class="lnk" href="https://arxiv.org/abs/XXXX.XXXXX" target="_blank" rel="noopener">arXiv:XXXX.XXXXX</a></p>
</li>
```

Remember to update the paper count in the Publications intro.

### Photos

They live in `images/`, already resized and stripped of EXIF (the originals from
WhatsApp can carry location data). `portrait.jpg` is the hero photo; the rest are
referenced from the Talks and Outreach sections.

To swap one, drop a replacement in `images/` under the same name, or add a new
`<figure class="shot">` block — copy an existing one and update `src`, `alt`,
`width`, `height` and the caption. The `width`/`height` attributes only reserve
layout space; the visible crop comes from `aspect-ratio` in `style.css`.

The portrait frame stays hidden until `portrait.jpg` actually loads, so a missing
file leaves no broken image.

### Changing the accent colour

One line in `style.css`. The green is tuned to [O III] λ5007; the hue is the
third number in the `oklch()` values under `:root` and `:root[data-theme="dark"]`.

## Local preview

```bash
python3 -m http.server 8000 --directory .
```

## Notes

- Dark and light themes follow the system setting and can be overridden with the
  toggle in the header; the choice persists in `localStorage`.
- Fonts are STIX Two Text (made for scientific publishing, so λ, ξ, ☉ and ★
  render properly) and Schibsted Grotesk for the interface, from Google Fonts.
- The coloured strips at the top edge and in the footer stand for the 56 J-PAS
  filters. They are generated in `script.js`; the colours are an approximate
  rendering of each wavelength, decorative rather than data. The top strip is
  also the reading progress: bands light up as you scroll.
- The hero spectrum is drawn as inline SVG in `index.html`; it is a schematic of
  an extreme emission-line galaxy, not real data, and the caption says so.
- The star field is one fixed canvas behind the whole page, painted from a
  fixed seed so it looks the same on every visit. Three depth layers move at
  different rates as you scroll, the stars scintillate, and below the hero the
  field dims so it never competes with the text. It runs at about 30 fps and
  stops in a background tab.
- Dark mode adds a faint teal and violet glow (`--sky` in `style.css`). Light
  mode keeps the stars as small crisp points: anything soft on a pale ground
  reads as dirt on the screen.
- Motion is limited on purpose: the headline rises a line at a time, the
  spectrum draws itself and the star field drifts. Everything else on the page
  is simply there when you scroll to it.
- `style.css` and `script.js` are referenced with a `?v=` stamp. Bump it when
  you change either file, otherwise returning visitors keep the cached copy
  for up to ten minutes.
- Clicking any photograph opens it in a native `<dialog>`, which gives Escape,
  the focus trap and focus return without extra code. The paper figures are
  deliberately excluded: they link to their full-resolution file instead.
- Colours were checked against WCAG AA in both themes (`--ink-3`, the
  faintest text colour, is 5.3:1 in light and 5.6:1 in dark).
- Paper figures have no panel. In light mode the published PNG is multiplied
  into the page; in dark mode a `-dark.png` variant is shown instead, with the
  white made transparent and black ink turned light grey, data colours
  untouched. After replacing a figure, regenerate them with
  `python3 tools/make-dark-figures.py images`.
- All motion is disabled under `prefers-reduced-motion`.
- The FECYT CV PDF is deliberately **not** in this repository — it contains a
  national ID number and should not be published. `.gitignore` excludes `*.pdf`.
- The 5 Sigma section has no link yet. When you have one, add it as a `.btn` or
  `.lnk` anchor inside that block in `index.html`.
