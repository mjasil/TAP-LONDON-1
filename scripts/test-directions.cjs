const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const state = { index: 0, overrides: {}, item: null };
const react = { ...React, useState(initial) {
  const index = state.index++;
  return React.useState(Object.hasOwn(state.overrides, index) ? state.overrides[index] : initial);
} };
const cache = new Map();
function load(file) {
  const filename = [file, file + '.tsx', file + '.ts', file + '.js', file + '.json'].find(name => fs.existsSync(name) && fs.statSync(name).isFile());
  assert(filename, file);
  if (cache.has(filename)) return cache.get(filename);
  if (filename.endsWith('.json') || filename.endsWith('.js')) return require(filename);
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  const context = vm.createContext({ module, exports: module.exports, console, URL, Date, Intl,
    require(spec) {
      if (spec === 'react') return react;
      if (spec === 'next/navigation') return { useParams: () => ({ id: state.item.id }),usePathname: () => '/' };
      if (spec === 'next/link') return { __esModule: true, default: ({ href, children, scroll, ...props }) => React.createElement('a', { ...props, href }, children) };
      if (spec === '@/lib/firestore') return { fetchCollection() { throw Error('Rendering must not read the database'); }, fetchDocument() { throw Error('Rendering must not read the database'); } };
      if (spec === '@/components/Photo' || spec === '@/components/DirectoryPhoto') return { __esModule: true, default: () => null };
      if (spec.startsWith('@/')) return load(path.join(root, spec.slice(2)));
      if (spec.startsWith('.')) return load(path.resolve(path.dirname(filename), spec));
      return require(spec);
    },
  });
  vm.runInContext(source, context, { filename });
  cache.set(filename, module.exports);return module.exports;
}
const pages = {
  shopping: load(path.join(root, 'app/shopping/[id]/page.tsx')).default,
  universities: load(path.join(root, 'app/universities/page.tsx')).default,
  hotels: load(path.join(root, 'app/hotels/HotelsPageClient.tsx')).default,
};
const decode = text => text.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
function render(section, item) {
  state.index = 0;state.item = item;
  state.overrides = section === 'shopping' ? { 0:item, 1:false } : section === 'universities' ? { 0:[item], 1:false } : {};
  const html = renderToStaticMarkup(React.createElement(pages[section], section === 'hotels' ? { initialItems: [item] } : {}));
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(match => ({
    href:decode((match[1].match(/href="([^"]*)"/) || [,''])[1]),
    label:decode((match[1].match(/aria-label="([^"]*)"/) || [,''])[1]),
    text:decode(match[2].replace(/<[^>]*>/g,'')).trim(),
    attrs:match[1],
  }));
  return { html, links };
}
let checked=0, stationMissing=0, bookingAndMap=0;
for (const section of Object.keys(pages)) {
  const rows = require(path.join(root,'public/catalogue',section+'.json'));
  for (const item of rows) {
    const { html, links } = render(section,item);
    const directions = links.filter(link => link.label === `Get Directions to ${item.name}`);
    assert.equal(directions.length,item.mapsUrl ? 1 : 0,`${section}/${item.id}: missing or duplicate Directions`);
    if (item.mapsUrl) {
      assert.equal(directions[0].href,new URL(item.mapsUrl).href,`${section}/${item.id}: wrong map destination`);
      assert(directions[0].attrs.includes('target="_blank"') && directions[0].attrs.includes('noopener noreferrer'));
    }
    if (section==='shopping' && !item.nearestStation) stationMissing++;
    if (section==='shopping' && item.nearestStation) assert(html.includes('Nearest Station'),'Station information was removed');
    if (section==='hotels' && item.bookingUrl) {
      assert(links.some(link=>link.text==='Book Now' && link.href===new URL(item.bookingUrl).href),'Hotel booking was replaced by Directions');
      bookingAndMap+=!!item.mapsUrl;
    }
    checked++;
  }
}
for (const section of Object.keys(pages)) {
  const item={id:'missing-map',name:'No verified location',description:'Location not supplied',bookingUrl:section==='hotels'?'https://example.com/book':undefined};
  assert(!render(section,item).links.some(link=>link.text==='Get Directions'),'Invented directions for a missing map');
  item.mapsUrl='javascript:alert(1)';
  assert(!render(section,item).links.some(link=>link.text==='Get Directions'),'Unsafe map scheme rendered');
}
console.log(`Rendered ${checked} cards/details: correct Directions destinations; ${stationMissing} shops work without station data; ${bookingAndMap} hotels retain both booking and maps; missing/unsafe map links are not fabricated.`);
