#!/usr/bin/env python3
"""Build the static homepage and paper pages from data/papers.json. No dependencies."""
from pathlib import Path
import html
import json
import hashlib

ROOT = Path(__file__).resolve().parents[1]
papers = json.loads((ROOT / "data/papers.json").read_text())
by_slug = {p["slug"]: p for p in papers}
SELECTED_SLUGS = ('cise', 'rowci', 'maci')
selected = [by_slug[slug] for slug in SELECTED_SLUGS]
other_papers = [p for p in papers if p['slug'] not in SELECTED_SLUGS]
e = lambda s: html.escape(str(s), quote=True)
BASE = "https://kangjun-noh.github.io"


def asset(path, prefix=''):
    version = hashlib.sha256((ROOT / path).read_bytes()).hexdigest()[:12]
    return f'{prefix}{path}?v={version}'


def duration_seconds(p):
    return (sum(s['duration'] for s in p['steps']) + 500) // 1000


def authors(p):
    return ", ".join("<strong>Kangjun Noh</strong>" if a == "Kangjun Noh" else e(a) for a in p.get("authors", []))


def local_pdf(p):
    version = p.get("pdfVersion")
    return p["pdfName"] + (f"?v={version}" if version else "")


def links(p, local=False):
    pdf = p.get("paperUrl", "")
    if local and p.get("pdfName"):
        pdf = local_pdf(p)
    parts = []
    if pdf:
        parts.append(f'<a class="button primary" href="{e(pdf)}" target="_blank" rel="noopener">Read paper <span aria-hidden="true">↗</span></a>')
    if p.get("codeUrl"):
        parts.append(f'<a class="button" href="{e(p["codeUrl"])}" target="_blank" rel="noopener">Code <span aria-hidden="true">↗</span></a>')
    if p["slug"] == "maci":
        parts.append('<a class="button" href="#presentation">Video &amp; slides <span aria-hidden="true">↓</span></a>')
    return "\n".join(parts)


def materials(p):
    parts = []
    if p.get("pdfName"):
        pdf = e(local_pdf(p))
        parts.append(f'''<section class="materials" id="paper">
          <h2>Read the paper</h2>
          <p class="summary">Preprint PDF hosted on this website.</p>
          <div class="actions"><a class="button primary" href="{pdf}" target="_blank" rel="noopener">Open PDF ↗</a><a class="button" href="{pdf}" download>Download PDF ↓</a></div>
          <details data-lazy-media><summary>Preview the PDF</summary><div class="inside"><p><a href="{pdf}" target="_blank" rel="noopener">Open in a new tab</a> if your browser does not show the preview.</p><iframe class="pdf-embed" data-src="{pdf}" title="{e(p['acronym'])} preprint PDF" loading="lazy"></iframe></div></details>
        </section>''')
    if p['slug'] == 'maci':
        parts.append('''<section class="materials" id="presentation">
          <h2>Presentation</h2>
          <div class="actions"><a class="button" href="https://youtu.be/NGpkGqoIin0" target="_blank" rel="noopener">Watch the 5-minute talk ↗</a><a class="button" href="slides.pdf" target="_blank" rel="noopener">Slides PDF ↗</a></div>
          <details data-lazy-media><summary>Watch the presentation</summary><div class="inside"><iframe class="video-embed" data-src="https://www.youtube.com/embed/NGpkGqoIin0" title="MACI presentation video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div></details>
          <details data-lazy-media><summary>View the slides</summary><div class="inside"><p><a href="slides.pdf" target="_blank" rel="noopener">Open slides in a new tab</a>.</p><iframe class="pdf-embed" data-src="slides.pdf" title="MACI presentation slides" loading="lazy"></iframe></div></details>
        </section>''')
    return '\n'.join(parts)


def project(p, next_p):
    slug = p['slug']
    steps = p['steps']
    fallback_step = steps[p.get('posterStep', 1)]
    duration = duration_seconds(p)
    author_html = f'<p class="authors">{authors(p)}</p>' if p.get('authors') else ''
    contributions = ''.join(f'<li>{e(x)}</li>' for x in p['contributions'])
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(p['acronym'])} · {e(p['title'])} | Kangjun Noh</title>
  <meta name="description" content="{e(p['subtitle'])}">
  <link rel="canonical" href="{BASE}/projects/{slug}/">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{e(p['title'])}">
  <meta property="og:description" content="{e(p['subtitle'])}">
  <meta property="og:url" content="{BASE}/projects/{slug}/">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{asset('assets/projects/project.css', '../../')}">
  <script defer src="{asset('assets/projects/math-svg.js', '../../')}"></script>
  <script defer src="{asset('assets/projects/' + p['visualFile'], '../../')}"></script>
  <script defer src="{asset('assets/projects/player.js', '../../')}"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div class="shell">
    <header class="topbar"><a class="brand" href="../../">K.NOH</a><a class="home-link" href="../../#selected-projects">← Selected projects</a></header>
    <main id="main">
      <section class="project-hero">
        <p class="eyebrow">{e(p['acronym'])} <span class="badge">{e(p['venue'])}</span></p>
        <h1>{e(p['title'])}</h1>
        <p class="subtitle">{e(p['subtitle'])}</p>
        {author_html}
        <div class="actions">{links(p, local=True)}</div>
      </section>
      <section class="film" aria-labelledby="visual-title" data-explainer="{slug}">
        <div class="section-heading"><h2 id="visual-title">The idea in {duration} seconds</h2><p>Core idea + {e(p.get('baseline', 'baseline'))} comparison</p></div>
        <div class="film-frame">
          <div class="film-topline"><span><span class="dot"></span>{e(p['acronym'])} / Visual abstract</span><span>{len(steps)} chapters · Loops</span></div>
          <div class="stage" data-stage role="img" aria-label="{e(fallback_step['caption'])}"><img src="{asset('assets/projects/' + slug + '-poster.svg', '../../')}" alt="{e(p['subtitle'])}"></div>
          <div class="player-controls js-only" hidden>
            <button class="icon-button" type="button" data-play aria-label="Play animation">▶</button>
            <button class="icon-button" type="button" data-replay aria-label="Replay from the beginning" title="Replay"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 6.5a6 6 0 1 1-1 6M2 2v5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <input class="timeline" type="range" min="0" max="{duration*1000}" value="0" data-timeline aria-label="Seek animation">
            <span class="time" data-time>00 / {duration} sec</span>
          </div>
        </div>
        <div class="chapters js-only" hidden data-chapters aria-label="Animation chapters"></div>
        <div class="caption"><h3 data-caption-title>{e(fallback_step['title'])}</h3><p data-caption-text>{e(fallback_step['caption'])}</p></div>
        <p class="film-note">A schematic illustration of the method. Shapes and values are illustrative, not experimental results.</p>
        <noscript><p class="film-note">The still illustration and paper links work without JavaScript. Enable JavaScript to play the animation.</p></noscript>
      </section>
      <section class="paper-details" aria-labelledby="method-title">
        <h2 id="method-title">What the method does</h2>
        <p class="summary">{e(p['summary'])}</p>
        <ol class="contributions">{contributions}</ol>
        <p class="scope"><strong>Scope of the result.</strong> {e(p['caveat'])}</p>
      </section>
      {materials(p)}
      <nav class="next-projects" aria-label="More research"><a href="../../#selected-projects">← Selected projects</a><a href="../{e(next_p['slug'])}/">Explore {e(next_p['acronym'])} <span aria-hidden="true">→</span></a></nav>
    </main>
    <footer>© 2026 Kangjun Noh · Yonsei University</footer>
  </div>
</body>
</html>
'''
    target = ROOT / 'projects' / slug / 'index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text('\n'.join(line.rstrip() for line in page.splitlines()) + '\n')


def card(p):
    slug = p['slug']
    short_links = [f'<a class="visual-link" href="projects/{slug}/">Visual overview <span aria-hidden="true">↗</span></a>']
    if p.get('paperUrl'):
        short_links.append(f'<a href="{e(p["paperUrl"])}" target="_blank" rel="noopener">Paper</a>')
    if p.get('codeUrl'):
        short_links.append(f'<a href="{e(p["codeUrl"])}" target="_blank" rel="noopener">Code</a>')
    if slug == 'maci':
        short_links.append('<a href="projects/maci/#presentation">Video &amp; slides</a>')
    return f'''<li class="selected-card">
        <a class="project-preview" href="projects/{slug}/" aria-label="Explore the {e(p['acronym'])} animated overview"><img src="{asset('assets/projects/' + slug + '-poster.svg')}" alt="" loading="lazy" width="1000" height="560"><span>{e(p['acronym'])} <b>{duration_seconds(p)} sec · Core idea + comparison</b></span></a>
        <div>
          <span class="venue-badge">{e(p['venue'])}</span>
          <h3 class="pub-title"><a href="projects/{slug}/">{e(p['title'])} <span class="arrow" aria-hidden="true">↗</span></a></h3>
          {('<div class="authors">'+authors(p)+'</div>') if p.get('authors') else ''}
          <p class="pub-summary">{e(p['subtitle'])}</p>
          <div class="links">{' '.join(short_links)}</div>
        </div>
      </li>'''


def publication_row(p):
    title = f'<a href="{e(p["paperUrl"])}" target="_blank" rel="noopener">{e(p["title"])}</a>'
    extra = f'<a href="{e(p["codeUrl"])}" target="_blank" rel="noopener">Code</a>' if p.get('codeUrl') else ''
    return f'''<li class="publication-row"><h3>{title}</h3><p class="authors">{authors(p)}</p><p class="publication-meta"><span>{e(p['venue'])}</span><a href="{e(p['paperUrl'])}" target="_blank" rel="noopener">Paper</a>{extra}</p></li>'''


def publication_page(p):
    """Keep old paper URLs useful without giving non-selected papers an animation."""
    body = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(p['title'])} | Kangjun Noh</title><meta name="description" content="{e(p['subtitle'])}"><link rel="canonical" href="{BASE}/projects/{e(p['slug'])}/"><link rel="stylesheet" href="{asset('assets/projects/project.css','../../')}"></head><body><div class="shell"><header class="topbar"><a class="brand" href="../../">K.NOH</a><a class="home-link" href="../../#publications">← Other publications</a></header><main><section class="project-hero"><p class="eyebrow">Publication <span class="badge">{e(p['venue'])}</span></p><h1>{e(p['title'])}</h1><p class="authors">{authors(p)}</p><p class="subtitle">{e(p['summary'])}</p><div class="actions">{links(p)}</div></section><nav class="next-projects"><a href="../../#publications">← Other publications</a><a href="../../#selected-projects">Selected projects →</a></nav></main><footer>© 2026 Kangjun Noh · Yonsei University</footer></div></body></html>'''
    (ROOT/'projects'/p['slug']/'index.html').write_text(body+'\n')


def homepage():
    cards = '\n'.join(card(p) for p in selected)
    publications = '\n'.join(publication_row(p) for p in other_papers)
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kangjun Noh | AI Reliability &amp; Conformal Inference</title>
  <meta name="description" content="Kangjun Noh, Yonsei University. Reliable self-evolving AI systems, conformal inference, and learning under imperfect proxy rewards.">
  <link rel="canonical" href="{BASE}/">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{asset('assets/home.css')}">
</head>
<body>
  <a class="skip" href="#about">Skip to content</a>
  <div class="wrap">
    <header><a class="logo" href="./">K.NOH</a><nav aria-label="Main navigation"><a href="#about">About</a><a href="#selected-projects">Projects</a><a href="#publications">Publications</a><a href="#contact">Contact</a></nav></header>
    <main>
      <section id="about" class="hero">
        <div class="hero-text">
          <h1>Kangjun Noh</h1>
          <div class="typing-container">Reliable Self-Evolving AI Systems</div>
          <p class="hero-desc">I am a graduate student at <a href="https://mlai.yonsei.ac.kr/" target="_blank" rel="noopener">MLAI Lab</a>, Yonsei University, advised by Prof. Kyungwoo Song.</p>
          <p class="hero-desc">I study how AI systems can reliably improve themselves under imperfect proxy rewards. My work uses conformal inference and uncertainty quantification to make evaluation and feedback more reliable, especially under distribution shift.</p>
          <div class="hero-actions"><a class="btn" href="#selected-projects">Selected projects</a><a class="btn" href="#publications">Publications</a><a class="btn" href="#contact">Get in touch</a></div>
        </div>
        <div class="hero-img-box"><img src="IMG_0510.jpg" alt="Kangjun Noh" width="280" height="280"></div>
      </section>
      <section id="selected-projects">
        <span id="research" aria-hidden="true"></span>
        <h2 class="section-title">Selected Projects</h2>
        <p class="research-intro">Three <strong style="color: #60A5FA;">first-author projects</strong> on conformal inference: reliable self-evolution, evaluation under shift, and factuality control. Each visual abstract explains the idea and compares it with a baseline.</p>
        <ul class="selected-list">{cards}</ul>
      </section>
      <section id="publications">
        <h2 class="section-title">Other Publications</h2>
        <ul class="other-publications">{publications}</ul>
      </section>
      <section id="contact">
        <h2 class="section-title">Contact</h2>
        <p class="research-intro">I welcome research discussions and collaborations on conformal inference, AI reliability, and reliable self-evolving systems.</p>
        <ul class="clean"><li>Email: <a href="mailto:shwndnjs58@yonsei.ac.kr">shwndnjs58@yonsei.ac.kr</a></li><li>GitHub: <a href="https://github.com/Kangjun-Noh" target="_blank" rel="noopener">github.com/Kangjun-Noh</a></li></ul>
      </section>
    </main>
    <footer>© 2026 Kangjun Noh · Yonsei University</footer>
  </div>
</body>
</html>
'''
    (ROOT / 'index.html').write_text('\n'.join(line.rstrip() for line in page.splitlines()) + '\n')


for i, p in enumerate(selected):
    project(p, selected[(i + 1) % len(selected)])
for p in other_papers:
    publication_page(p)
homepage()
print(f'Built homepage, {len(selected)} selected projects, and {len(other_papers)} plain publication pages.')
