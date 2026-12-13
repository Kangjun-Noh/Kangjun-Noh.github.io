// Render LaTeX once at build time. The website serves only font-independent SVG paths.
const fs = require('fs');
const path = require('path');
const {mathjax} = require('mathjax-full/js/mathjax.js');
const {TeX} = require('mathjax-full/js/input/tex.js');
const {SVG} = require('mathjax-full/js/output/svg.js');
const {liteAdaptor} = require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler} = require('mathjax-full/js/handlers/html.js');
const {AllPackages} = require('mathjax-full/js/input/tex/AllPackages.js');
const root = path.join(__dirname, '..');
const sources = JSON.parse(fs.readFileSync(path.join(root, 'data/formulas.json'), 'utf8'));
const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', {InputJax: new TeX({packages: AllPackages}), OutputJax: new SVG({fontCache: 'none'})});
const out = path.join(root, 'assets/math');
fs.mkdirSync(out, {recursive: true});
const registry = {};
for (const [key, tex] of Object.entries(sources)) {
  if (!/^[a-z0-9-]+$/.test(key)) throw new Error('Invalid formula key: ' + key);
  const container = doc.convert(tex, {display: true});
  let svg = adaptor.outerHTML(adaptor.firstChild(container));
  if (svg.includes('data-mjx-error') || svg.includes('<text')) throw new Error('LaTeX did not render as paths: ' + key);
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const [x,y,w,h] = viewBox;
  const pad = 45;
  const width = (w+2*pad)/40, height = (h+2*pad)/40;
  svg = svg.replace(/currentColor/g, '#edf2f5')
    .replace(/viewBox="[^"]+"/, `viewBox="${x-pad} ${y-pad} ${w+2*pad} ${h+2*pad}"`)
    .replace(/width="[^"]+"/, `width="${width}"`)
    .replace(/height="[^"]+"/, `height="${height}"`)
    .replace(/style="[^"]*"/, 'style="color:#edf2f5"');
  fs.writeFileSync(path.join(out,key+'.svg'),svg);
  registry[key]={tex,width,height,uri:'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')};
}
const helper = `
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  window.mathSvg = function (key, x, y, width, height) {
    const formula = formulas[key];
    if (!formula) throw new Error('Missing compiled LaTeX: ' + key);
    return '<image x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" preserveAspectRatio="xMidYMid meet" data-math-key="' + escape(key) + '" href="' + formula.uri + '" aria-hidden="true" />';
  };
  window.MATH_SVG = formulas;
})();
`;
fs.writeFileSync(path.join(root,'assets/projects/math-svg.js'), '// Generated from data/formulas.json by scripts/build-math.js.\n(() => {\n  const formulas='+JSON.stringify(registry)+';\n'+helper);
console.log(`Rendered ${Object.keys(registry).length} LaTeX formulas to SVG paths.`);
