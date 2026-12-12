import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const isPagesMode = process.argv.includes('--pages');
const distDir = path.resolve('dist');
const indexPath = path.join(distDir, 'index.html');
const rawIndexHtml = fs.readFileSync(indexPath, 'utf8');

if (isPagesMode) {
  // 1. Ensure strictly relative "./" asset URLs so GitHub Pages works at both /<repo>/ subpaths and root domains
  assert(
    !/\b(?:src|href)="\/(?!\/)/.test(rawIndexHtml),
    'Found root-absolute asset path in dist/index.html; expected relative "./" paths for GitHub Pages compatibility!'
  );

  // 2. Verify every local asset referenced in dist/index.html exists inside dist/
  const localRefs = [...rawIndexHtml.matchAll(/\b(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
  assert(localRefs.length >= 2, 'Expected relative JS and CSS asset references in dist/index.html');
  for (const relRef of localRefs) {
    const targetPath = path.join(distDir, relRef.replace(/^\.\//, ''));
    assert(fs.existsSync(targetPath), `Missing built Pages asset referenced by index.html: ${relRef}`);
  }

  // 3. Verify pixel-art manifest & assets were copied from public/assets/ into dist/assets/
  const manifestPath = path.join(distDir, 'assets', 'manifest.json');
  assert(fs.existsSync(manifestPath), 'Missing dist/assets/manifest.json in Pages output');

  // 4. Write .nojekyll (disables Jekyll underscore/processing quirks) and 404.html SPA fallback
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(path.join(distDir, '404.html'), rawIndexHtml, 'utf8');

  // Remove standalone single-file HTML if left over from an earlier run so the Pages artifact stays lean
  const staleSingle = path.join(distDir, 'ten-billion-papers-standalone.html');
  if (fs.existsSync(staleSingle)) {
    fs.unlinkSync(staleSingle);
  }

  console.log(
    `Verified GitHub Pages package in ${distDir} (${localRefs.length} relative entry assets + .nojekyll + 404.html).`
  );
  process.exit(0);
}

// Single-file offline HTML bundle mode (`npm run build:single`)
let html = rawIndexHtml;

// Remove modulepreload links when inlining scripts
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '');

// Inline SVG favicon as data URI
html = html.replace(/<link[^>]+rel="icon"[^>]+href="([^"]+)"[^>]*>/g, (full, href) => {
  const iconPath = path.join(distDir, href.replace(/^\.\//, ''));
  if (!fs.existsSync(iconPath)) return full;
  const b64 = fs.readFileSync(iconPath).toString('base64');
  return `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64}" />`;
});

// Inline local CSS
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (full, href) => {
  if (/^https?:\/\//i.test(href)) return full;
  const cssPath = path.join(distDir, href.replace(/^\.\//, ''));
  const css = fs.readFileSync(cssPath, 'utf8');
  return `<style>\n${css}\n</style>`;
});

let inlinedScripts = '';
html = html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const jsPath = path.join(distDir, src.replace(/^\.\//, ''));
  const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
  inlinedScripts += `<script type="module">\n${js}\n</script>\n`;
  return '';
});

html = html.replace('</body>', () => `${inlinedScripts}  </body>`);

const bodyCloseCount = (html.match(/<\/body>/gi) || []).length;
assert.equal(bodyCloseCount, 1, `Expected exactly 1 </body> tag in bundled HTML, got ${bodyCloseCount}`);
const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/);
assert(scriptMatch, 'Missing inlined <script> block in bundled HTML');
new vm.SourceTextModule ? void 0 : void 0;

const outSingle = path.join(distDir, 'ten-billion-papers-standalone.html');
fs.writeFileSync(outSingle, html, 'utf8');
const kb = (fs.statSync(outSingle).size / 1024).toFixed(1);
console.log(`Bundled single-file HTML (${kb} KB): ${outSingle}`);
