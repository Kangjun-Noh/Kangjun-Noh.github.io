# Kangjun Noh — research website

Static GitHub Pages site. **Selected Projects** features CISE, RoWCI, and MACI, each with its own animated visual abstract and a comparison with one baseline from the paper. Other publications appear in a separate text list. Their old project URLs remain available as plain publication pages.

RoWCI's supplied preprint is hosted at `projects/rowci/RoWCI.pdf`; MACI's existing slides and presentation links remain on its project page.

## Update content

Edit `data/papers.json` for publication details, the three `assets/projects/*-visual.js` files for animation scenes, and `data/formulas.json` for LaTeX formulas. To rebuild everything:

```sh
npm ci
npm run build
```

The build renders LaTeX with the pinned MathJax dependency, creates poster frames, synchronizes the scene captions into the metadata, and generates the HTML. Commit the generated HTML, SVG, and math registry along with the sources. All CSS and script URLs are fingerprinted to avoid stale cached assets.

No build service or installed JavaScript dependencies are required to **serve** the site. Formula glyphs are pre-rendered SVG paths, so the visitor does not need a math font or an external math-rendering service. The original LaTeX remains editable in `data/formulas.json`.

Each animation in `assets/projects/*-visual.js` exposes `window.PAPER_VISUALS[slug]` with `steps` and `render(step, progress)`. The shared player supports pause, replay, seeking, chapter selection, and reduced-motion preferences. It stops drawing when the page or animation is out of view. Text, links, and static fallback frames remain available without JavaScript.

The final chapter compares MACI with BCI, RoWCI with SCI-BA, and CISE with LLEMA. These are schematic explanations rather than numerical reproductions of experiments. Keep the same example on both sides, preserve the baseline's actual mechanism, and retain the paper's assumptions and scope in the captions and page copy.
