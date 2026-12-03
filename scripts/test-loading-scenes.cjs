const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
let currentPath = '/';
const cache = new Map();
function load(relative) {
  const base = path.resolve(root, relative);
  const filename = [base, base + '.ts', base + '.tsx'].find(p => fs.existsSync(p) && fs.statSync(p).isFile());
  assert(filename, relative);
  if (cache.has(filename)) return cache.get(filename);
  const module = { exports: {} };
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  vm.runInNewContext(output, { module, exports: module.exports, require(name) {
    if (name === 'next/navigation') return { usePathname: () => currentPath };
    if (name.startsWith('@/')) return load(name.slice(2));
    if (name.startsWith('.')) return load(path.relative(root,path.resolve(path.dirname(filename),name)));
    return require(name);
  } }, { filename });
  cache.set(filename,module.exports);return module.exports;
}
const { LOADING_THEMES, loadingThemeForPath } = load('lib/loadingThemes.ts');
const PageLoading = load('components/PageLoading.tsx').default;
const DirectorySkeleton = load('components/DirectorySkeleton.tsx').default;
const WelcomeLoader = load('components/WelcomeLoader.tsx').default;
function luminance(hex) {
  const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
function contrast(a,b) { const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
let renders=0;
for (const [key,theme] of Object.entries(LOADING_THEMES)) {
  currentPath=`/${key}/example?from=home`;
  assert.equal(loadingThemeForPath(currentPath).key,key);
  const Fallback=load(`app/${key}/loading.tsx`).default;
  for (const element of [React.createElement(Fallback),React.createElement(PageLoading),React.createElement(PageLoading,{compact:true}),React.createElement(DirectorySkeleton)]) {
    const html=renderToStaticMarkup(element);
    assert(html.includes(`data-loading-theme="${key}"`),currentPath);
    assert.equal((html.match(/role="status"/g)||[]).length,1,'One loading announcement per scene');
    assert(html.includes('aria-live="polite"') && html.includes('aria-hidden="true"'));
    assert(!html.includes('<img') && !html.includes('<button'),'Loaders need no downloads or extra user action');
    renders++;
  }
  const welcome=renderToStaticMarkup(React.createElement(WelcomeLoader));
  assert(welcome.includes(`data-loading-theme="${key}"`) && welcome.includes('Explore now'));
  renders++;
  for(const color of [theme.ink,theme.muted,theme.accent]) assert(contrast(theme.background,color)>=4.5,`${key}: insufficient text contrast`);
}
currentPath='/';
const home=renderToStaticMarkup(React.createElement(WelcomeLoader));
assert(home.includes('Getting London ready for you') && !home.includes('data-loading-theme='),'Keep the approved homepage welcome');
assert.equal(loadingThemeForPath('/brands/apc').key,'shopping');
assert.equal(loadingThemeForPath('hiddenGems').key,'hidden-gems');
assert.equal(loadingThemeForPath('/unknown').key,'places');
assert.equal(new Set(Object.values(LOADING_THEMES).map(t=>t.template)).size,4);
const main=['places','food','shopping','nightlife','hotels','kids'];
assert.equal(new Set(main.map(k=>LOADING_THEMES[k].artwork)).size,6);
assert.equal(new Set(main.map(k=>LOADING_THEMES[k].background)).size,6);
const css=fs.readFileSync(path.join(root,'app/loading-scenes.css'),'utf8');
assert(css.includes('prefers-reduced-motion: reduce'));
console.log(`${renders} rendered loading states passed across ${Object.keys(LOADING_THEMES).length} sections; aliases, distinct primary themes and readable palettes passed.`);
