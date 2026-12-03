const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(file, overrides = {}, cache = new Map()) {
 const resolved = file.startsWith('@/') ? path.join(root, file.slice(2)) : file;
 const full = /\.(json|js|ts)$/.test(resolved) ? resolved : fs.existsSync(resolved + '.js') ? resolved + '.js' : resolved + '.ts';
 if (overrides[full]) return overrides[full];
 if (cache.has(full)) return cache.get(full);
 if (full.endsWith('.json') || full.endsWith('.js')) return require(full);
 const source = ts.transpileModule(fs.readFileSync(full, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText;
 const module = { exports: {} }; cache.set(full, module.exports);
 const context = vm.createContext({ module, exports: module.exports, Date, Map, Set, URL, URLSearchParams, AbortSignal, console,
  fetch: overrides.fetch, window: overrides.window,
  require: spec => spec.startsWith('@/') ? load(spec, overrides, cache) : spec.startsWith('.') ? load(path.resolve(path.dirname(full), spec), overrides, cache) : require(spec),
 });
 vm.runInContext(source, context); cache.set(full, module.exports);return module.exports;
}
(async () => {
 const { savedDirectoryPage } = load(path.join(root, 'lib/savedDirectoryPage.ts'));
 for (const [section, category, minimum] of [['shopping','Technology',100], ['shopping','Gifts & Souvenirs',100], ['shopping','Shopping Areas',50], ['food','Tea & Chai',100], ['kids','Museums',100], ['places','Free Things',50]]) {
  const first = savedDirectoryPage(section, { category });
  assert(first.total >= minimum, category);assert.equal(first.items.length,24);
  const second = savedDirectoryPage(section, { category, cursor:first.nextCursor });
  assert.equal(second.total,first.total);
  assert(!second.items.some(item => first.items.some(old => old.id===item.id)), 'Pagination repeated a card');
 }
 assert(savedDirectoryPage('places', {category:'Photo Spots',search:'west'}).total > 0);
 assert(savedDirectoryPage('places', {category:'Free Things',filter:'free'}).total > 0);
 let calls=0;
 const api=load(path.join(root,'lib/directoryPage.ts'), {
  [path.join(root,'lib/firestore.ts')]:{parseFields:fields=>fields},
  fetch: async()=>{calls++;return {ok:false,status:429};},
 });
 assert.equal((await api.fetchDirectoryPage('shopping',{category:'Technology'})).total,100);
 const initialCalls=calls;
 assert.equal((await api.fetchDirectoryPage('food',{category:'Tea & Chai'})).total,100);
 assert.equal(calls,initialCalls,'Unavailable database was hammered again');
 let clientCalls=0;
 const client=load(path.join(root,'lib/firestore.ts'),{window:{},fetch:async url=>{
  clientCalls++;
  if(url.startsWith('https:'))return {ok:false,status:429};
  assert(url.startsWith('/catalogue/'));return {ok:true,json:async()=>require(path.join(root,'public',url))};
 }});
 assert.equal((await client.fetchCollection('muslim')).length,211);
 await client.fetchCollection('muslim');assert.equal(clientCalls,2);
 for (const section of ['shopping','hotels','theatre','universities','music','hiddenGems']) assert((await client.fetchCollection(section)).length > 0, section + ' saved client data');
 const server=load(path.join(root,'lib/firestore.ts'),{fetch:async()=>({ok:false,status:429})});
 assert.equal((await server.fetchCollection('emergency')).length,15,'Server-rendered emergency directory must retain its saved contacts');
 for(const filename of fs.readdirSync(path.join(root,'public/catalogue')).filter(x=>x.endsWith('.json'))){
  for(const item of require(path.join(root,'public/catalogue',filename))){
   assert(!('directoryKeys' in item) && !('partnerAgreementRef' in item));
  }
 }
 console.log('Saved catalogue: category/search/filter/pagination, database-quota fallback, retry cooldown and client cache checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
