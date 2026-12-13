// Generate a static fallback image from the same SVG renderer used by each player.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const papers = JSON.parse(fs.readFileSync(path.join(root, 'data/papers.json'), 'utf8'));
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/projects/math-svg.js'), 'utf8'), sandbox);
const selected = papers.filter(p => ['cise','rowci','maci'].includes(p.slug));
for (const file of new Set(selected.map(p => p.visualFile))) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/projects', file), 'utf8'), sandbox);
}
for (const p of selected) {
  const definition = sandbox.window.PAPER_VISUALS[p.slug];
  if (!definition) throw new Error(`No visual for ${p.slug}`);
  p.steps = definition.steps;
  const svg = definition.render(p.posterStep === undefined ? 1 : p.posterStep, .65);
  fs.writeFileSync(path.join(root, 'assets/projects', p.slug + '-poster.svg'), svg);
}
fs.writeFileSync(path.join(root,'data/papers.json'), JSON.stringify(papers,null,2)+'\n');
console.log(`Built ${selected.length} poster frames and synchronized scene captions.`);
