const fs=require('fs'),vm=require('vm'),path=require('path');
const sourceCache=new Map();
function harness(root=path.resolve(__dirname,'..'),seed=1,ref=null){let state=seed;const elements=new Map(),storage=new Map();function el(id){if(!elements.has(id))elements.set(id,{innerHTML:'',style:{},querySelectorAll:()=>[],querySelector:()=>null,classList:{add(){}},getAttribute(){return '';}});return elements.get(id);}
const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const ctx=vm.createContext({console,Math:Object.assign(Object.create(Math),{random}),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{getElementById:el,querySelectorAll:()=>[]},window:{scrollTo(){}},setTimeout(){},performance:{now:()=>0},requestAnimationFrame(){}});
const read=f=>{const key=(ref||'local')+':'+f;if(!sourceCache.has(key))sourceCache.set(key,ref?require('child_process').execFileSync('git',['show',ref+':'+f],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.join(root,f),'utf8'));return sourceCache.get(key);};const html=read('index.html');for(const m of html.matchAll(/<script src="([^"]+)"/g)){if(/audio|main/.test(m[1]))continue;vm.runInContext(read(m[1]).replace('var acts=[','var acts=globalThis.__acts=['),ctx);}
const run=s=>vm.runInContext(s,ctx);run('render=()=>{};toast=()=>{};');
const setup=(origin=1,talent='wengu')=>run(`newGame();S.origin=ORIGINS[${origin}];Object.assign(S,S.origin.init);S.xueshi+=(S.legacyXueshi||0);S.prof=Object.fromEntries(Object.entries(S.origin.prof).map(([k,v])=>[k,v+5]));S.talent=${JSON.stringify(talent)};S.name='验证书生';S.phase='life';assignExamMeta();renderLife(document.getElementById('app'));`);
return {ctx,run,setup,storage,random};}
module.exports=harness;
