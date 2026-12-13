# Kangjun Noh — research website

Static GitHub Pages site. The homepage links to a dedicated page and animated visual abstract for each paper. RoWCI's supplied preprint is hosted at `projects/rowci/RoWCI.pdf`; MACI's existing slides and presentation links remain on its project page.

## Update content

Edit `data/papers.json`, then run:

```sh
python3 scripts/build.py
node scripts/build-posters.js
```

Commit the generated HTML and SVG files along with the edited sources. No build service or JavaScript dependencies are required to serve the site.

Each animation in `assets/projects/*-visual.js` exposes `window.PAPER_VISUALS[slug]` with `steps` and `render(step, progress)`. The shared player supports pause, replay, seeking, chapter selection, and reduced-motion preferences. It stops drawing when the page or animation is out of view. Text, links, and static fallback frames remain available without JavaScript.

The animations are schematic explanations, not numerical reproductions of the papers' experiments. Keep the paper's assumptions and the scope of its claims in the page copy when revising a visual.
