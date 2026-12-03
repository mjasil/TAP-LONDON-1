const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const root=path.resolve(__dirname,'..');
let now=1000000,blocked=false;const storage=new Map(),events=[];
const store={getItem:k=>{if(blocked)throw Error('blocked');return storage.get(k)||null;},setItem:(k,v)=>{if(blocked)throw Error('quota');storage.set(k,v);},removeItem:k=>storage.delete(k)};
class FakeDate extends Date{static now(){return now}}
class Event{constructor(type){this.type=type}}class CustomEvent extends Event{constructor(type,{detail}){super(type);this.detail=detail}}
const effects=[];let currentPath='/shopping';
const listeners=new Map(),frames=new Map(),timers=new Map();let id=0,waiting=false,height=4000,scrolls=[],observer;
const win={innerHeight:800,dispatchEvent:e=>events.push(e),addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:n=>listeners.delete(n),scrollTo:args=>scrolls.push(args.top)};
const document={documentElement:{get scrollHeight(){return height}},body:{},querySelector:s=>s.includes('data-loading-theme')?(waiting?{}:null):{},addEventListener(){},removeEventListener(){}};
const history={scrollRestoration:'auto'};
class Observer{constructor(cb){this.cb=cb;observer=this}observe(){}disconnect(){this.disconnected=true}}
const cache=new Map();
function load(rel){
 const base=path.resolve(root,rel),file=[base,base+'.ts',base+'.tsx'].find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());assert(file,rel);
 if(cache.has(file))return cache.get(file);
 const module={exports:{}};const output=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(output,{module,exports:module.exports,console,Date:FakeDate,sessionStorage:store,localStorage:store,window:win,document,history,location:{get pathname(){return currentPath},search:''},Event,CustomEvent,MutationObserver:Observer,
 requestAnimationFrame:fn=>{const key=++id;frames.set(key,fn);return key},cancelAnimationFrame:key=>frames.delete(key),setTimeout:fn=>{const key=++id;timers.set(key,fn);return key},clearTimeout:key=>timers.delete(key),
 require(name){if(name==='react')return {...React,useEffect:fn=>effects.push(fn),useRef:v=>({current:v})};if(name==='next/navigation')return{usePathname:()=>currentPath};if(name.startsWith('@/'))return load(name.slice(2));if(name.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(file),name)));return require(name);}
 },{filename:file});cache.set(file,module.exports);return module.exports;
}
const browse=load('lib/browseMemory.ts'),saved=load('lib/savedPlaces.ts');let checks=0;
function check(name,run){run();checks++;console.log('✓ '+name)}
check('filters, quick filters and loaded counts survive view recreation',()=>{
 browse.writeBrowseValue('/shopping','category','Fashion & Accessories');browse.writeBrowseValue('/shopping','filters',['near-station']);browse.writeBrowseValue('/shopping','visibleCount',120);
 assert.equal(browse.readBrowseValue('/shopping','category','All'),'Fashion & Accessories');assert.equal(browse.readBrowseValue('/shopping','visibleCount',24),120);assert.equal(browse.readBrowseValue('/shopping','filters',[])[0],'near-station');
 assert.equal(browse.readBrowseValue('/food','category','All'),'All');
});
check('hydration restores filters before persisting, without overwriting them with defaults',()=>{
 const source=ts.transpileModule(fs.readFileSync(path.join(root,'lib/useBrowseState.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
 const mod={exports:{}};const slots=[];let index=0;let pendingEffects=[];
 vm.runInNewContext(source,{module:mod,exports:mod.exports,require(name){
  if(name==='react')return {useState(initial){const i=index++;if(!(i in slots))slots[i]=initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value}]},useRef(value){const i=index++;return slots[i]||(slots[i]={current:value})},useEffect(fn){pendingEffects.push(fn)}};
  if(name==='next/navigation')return{usePathname:()=>'/shopping'};return browse;
 }});
 const render=()=>{index=0;pendingEffects=[];const result=mod.exports.useBrowseState('category','All');pendingEffects.forEach(fn=>fn());return result};
 assert.equal(render()[0],'All');assert.equal(browse.readBrowseValue('/shopping','category','All'),'Fashion & Accessories');
 const restored=render();assert.equal(restored[0],'Fashion & Accessories');assert.equal(restored[2],true);
 restored[1]('Markets');render();assert.equal(browse.readBrowseValue('/shopping','category','All'),'Markets');
});
check('all loaded pages and cursor are kept together',()=>{
 const page={items:Array.from({length:120},(_,id)=>({id})),nextCursor:'next',total:1578};browse.cacheBrowseResults('shopping-fashion',page);assert.equal(browse.cachedBrowseResults('shopping-fashion'),page);
 now+=1800001;assert.equal(browse.cachedBrowseResults('shopping-fashion'),null);
});
check('return origins preserve the exact search and scroll through nested details',()=>{
 browse.rememberExploreOrigin('/search?q=soho','/shopping/shop-1',1840);browse.rememberExploreOrigin('/shopping/shop-1','/brands/brand-1',120);
 const origin=browse.readExploreOrigin('/brands/brand-1');assert.equal(origin.href,'/search?q=soho');assert.equal(origin.scrollY,1840);
 browse.requestExploreRestore(origin);assert.equal(browse.takeExploreRestore('/shopping'),null);assert.equal(browse.takeExploreRestore(origin.href).scrollY,1840);assert.equal(browse.takeExploreRestore(origin.href),null);
});
check('external destinations and unrelated routes cannot become return links',()=>{
 for(const href of ['https://evil.test/','//evil.test','javascript:alert(1)','/admin','/shopping/other'])assert.equal(browse.isBrowseHref(href),false);
 browse.rememberExploreOrigin('//evil.test','/food/unsafe',20);assert.equal(browse.readExploreOrigin('/food/unsafe'),null);
});
check('blocked storage keeps same-tab browsing functional',()=>{
 blocked=true;browse.writeBrowseValue('/food','query','chai');assert.equal(browse.readBrowseValue('/food','query',''),'chai');browse.rememberExploreOrigin('/food','/food/chai',900);assert.equal(browse.readExploreOrigin('/food/chai').scrollY,900);blocked=false;
});
check('homepage discoveries can return to their original position',()=>{browse.rememberExploreOrigin('/','/places/eye',720);assert.equal(browse.readExploreOrigin('/places/eye').href,'/');assert.equal(browse.readExploreOrigin('/places/eye').scrollY,720);});
check('old filters and origins expire',()=>{now+=1800001;assert.equal(browse.readBrowseValue('/shopping','visibleCount',24),24);assert.equal(browse.readExploreOrigin('/brands/brand-1'),null);});
const place={key:'place:one',name:'London place',href:'/places/one'};
check('save feedback is emitted after successful storage, and removal is distinct',()=>{
 storage.clear();events.length=0;saved.toggleSavedPlace(place);assert.equal(saved.readSavedPlaces().length,1);assert.equal(events[1].detail.saved,true);assert.equal(events[0].type,'tap-saved-places');saved.toggleSavedPlace(place);assert.equal(saved.readSavedPlaces().length,0);assert.equal(events.at(-1).detail.saved,false);
});
check('failed storage never reports a successful save',()=>{events.length=0;blocked=true;const result=saved.toggleSavedPlace(place);blocked=false;assert.equal(result.length,0);assert.equal(events.length,1);assert(events[0].detail.error);assert.equal(saved.readSavedPlaces().length,0);});
check('full lists keep existing places and explain the limit',()=>{
 store.setItem('tap_saved_places',JSON.stringify(Array.from({length:200},(_,i)=>({...place,key:'p:'+i}))));events.length=0;saved.toggleSavedPlace(place);assert(events.at(-1).detail.error);assert.equal(saved.readSavedPlaces().length,200);saved.toggleSavedPlace({...place,key:'p:0'});assert.equal(saved.readSavedPlaces().length,199);
});
const Restore=load('components/BrowseRestoration.tsx').default;
function startRestore({loading=false,docHeight=4000}={}){
 effects.length=0;frames.clear();timers.clear();listeners.clear();scrolls=[];waiting=loading;height=docHeight;history.scrollRestoration='auto';currentPath='/shopping';browse.requestExploreRestore({href:'/shopping',scrollY:1800,at:now});Restore();return effects[1]();
}
function flush(){for(let i=0;i<5&&frames.size;i++){const jobs=[...frames.values()];frames.clear();jobs.forEach(fn=>fn())}}
check('scroll restoration waits for the real results, then releases listeners',()=>{
 const cleanup=startRestore({loading:true});flush();assert.equal(scrolls.length,0);waiting=false;observer.cb();flush();assert.equal(scrolls[0],1800);assert.equal(history.scrollRestoration,'auto');assert(observer.disconnected);assert.equal(timers.size,0);assert.equal(listeners.size,0);cleanup();
});
check('user scrolling cancels an unfinished restoration',()=>{const cleanup=startRestore({loading:true});flush();listeners.get('wheel')();waiting=false;observer.cb();flush();assert.equal(scrolls.length,0);assert.equal(history.scrollRestoration,'auto');cleanup();});
check('a pending restore survives effect cleanup and retry',()=>{const cleanup=startRestore({loading:true});cleanup();assert.equal(browse.takeExploreRestore('/shopping').scrollY,1800);});
check('shorter refreshed results clamp safely at the deadline',()=>{const cleanup=startRestore({docHeight:1400});flush();assert.equal(scrolls.length,0);[...timers.values()][0]();assert.equal(scrolls[0],600);assert.equal(history.scrollRestoration,'auto');cleanup();});
const Progress=load('components/TripProgress.tsx').default;
check('each real trip phase has one current step and truthful completed steps',()=>{
 for(let phase=0;phase<3;phase++){const html=renderToStaticMarkup(React.createElement(Progress,{phase,days:3}));assert.equal((html.match(/aria-current="step"/g)||[]).length,1);assert.equal((html.match(/data-complete="true"/g)||[]).length,phase);assert.equal((html.match(/role="status"/g)||[]).length,1)}
});
console.log(`${checks} interaction and return-navigation checks passed.`);
