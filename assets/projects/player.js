(() => {
  'use strict';
  const root = document.querySelector('[data-explainer]');
  if (!root) return;
  const key = root.dataset.explainer;
  const visual = window.PAPER_VISUALS && window.PAPER_VISUALS[key];
  if (!visual || !visual.steps || !visual.steps.length) return;

  const stage = root.querySelector('[data-stage]');
  const play = root.querySelector('[data-play]');
  const replay = root.querySelector('[data-replay]');
  const range = root.querySelector('[data-timeline]');
  const time = root.querySelector('[data-time]');
  const captionTitle = root.querySelector('[data-caption-title]');
  const captionText = root.querySelector('[data-caption-text]');
  const chapterWrap = root.querySelector('[data-chapters]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const durations = visual.steps.map(s => s.duration || 5000);
  const total = durations.reduce((a, b) => a + b, 0);
  const starts = durations.map((_, i) => durations.slice(0, i).reduce((a, b) => a + b, 0));
  let current = reduced.matches ? durations[0] * .55 : 0;
  let playing = !reduced.matches;
  let visible = true;
  let last = null;
  let lastRender = -Infinity;
  let currentChapter = -1;
  let request = null;

  const icons = {
    play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5 16 10 6 16.5Z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3v12H5zm7 0h3v12h-3z" fill="currentColor"/></svg>'
  };
  const chapters = visual.steps.map((step, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chapter';
    b.setAttribute('aria-label', `Chapter ${i + 1}: ${step.title}`);
    b.setAttribute('aria-pressed', 'false');
    const num = document.createElement('span');
    num.className = 'chapter-num';
    num.textContent = String(i + 1).padStart(2, '0');
    const label = document.createElement('span');
    label.textContent = step.title;
    b.append(num, label);
    b.addEventListener('click', () => {
      current = starts[i] + durations[i] * .55;
      setPlaying(false);
      render();
    });
    chapterWrap.append(b);
    return b;
  });
  if (chapters.length === 3) chapterWrap.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))';
  range.max = String(total);
  range.step = '20';

  function position() {
    let i = durations.length - 1;
    while (i > 0 && current < starts[i]) i--;
    return { i, p: Math.min(1, Math.max(0, (current - starts[i]) / durations[i])) };
  }
  function render() {
    const { i, p } = position();
    stage.innerHTML = visual.render(i, p);
    const svg = stage.querySelector('svg');
    if (svg) svg.setAttribute('aria-hidden', 'true');
    if (currentChapter !== i) {
      currentChapter = i;
      captionTitle.textContent = visual.steps[i].title;
      captionText.textContent = visual.steps[i].caption;
      stage.setAttribute('aria-label', visual.steps[i].caption);
      chapters.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    }
    range.value = String(Math.round(current));
    range.setAttribute('aria-valuetext', `${Math.floor(current / 1000)} of ${Math.round(total / 1000)} seconds. ${visual.steps[i].title}`);
    time.textContent = `${String(Math.floor(current / 1000)).padStart(2, '0')} / ${Math.round(total / 1000)} sec`;
    root.dataset.step = String(i);
    root.dataset.playing = String(playing);
  }
  function schedule() {
    if (playing && visible && !document.hidden && request === null) request = requestAnimationFrame(tick);
  }
  function tick(now) {
    request = null;
    if (!playing || !visible || document.hidden) { last = null; return; }
    if (last !== null) current = (current + Math.min(now - last, 120)) % total;
    last = now;
    if (now - lastRender >= 32) { render(); lastRender = now; }
    schedule();
  }
  function setPlaying(value) {
    playing = value;
    last = null;
    play.innerHTML = icons[playing ? 'pause' : 'play'];
    play.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    play.setAttribute('title', playing ? 'Pause' : 'Play');
    if (!playing && request !== null) { cancelAnimationFrame(request); request = null; }
    root.dataset.playing = String(playing);
    schedule();
  }
  play.addEventListener('click', () => setPlaying(!playing));
  replay.addEventListener('click', () => { current = 0; currentChapter = -1; render(); setPlaying(true); });
  range.addEventListener('input', () => { current = Number(range.value); setPlaying(false); render(); });
  document.addEventListener('visibilitychange', () => { last = null; schedule(); });
  reduced.addEventListener('change', e => { if (e.matches) setPlaying(false); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      last = null;
      schedule();
    }, { threshold: .05 }).observe(stage);
  }
  window.addEventListener('pagehide', () => setPlaying(false));
  root.querySelectorAll('.js-only').forEach(el => { el.hidden = false; });
  render();
  setPlaying(playing);

  document.querySelectorAll('details[data-lazy-media]').forEach(details => {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      details.querySelectorAll('iframe[data-src]').forEach(frame => {
        frame.src = frame.dataset.src;
        frame.removeAttribute('data-src');
      });
    });
  });
})();
