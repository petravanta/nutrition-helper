// Checks what the JSON Schemas can't: unique ids, nutrient keys that exist in the app's NUTRIENTS catalog, and stack-rules
// pointing at med-interactions ids that exist.
// Run: node scripts/check-data.js
const fs=require('fs'), path=require('path');
const root=path.join(__dirname,'..'), read=f=>JSON.parse(fs.readFileSync(path.join(root,'data',f+'.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cat=html.slice(html.indexOf('const NUTRIENTS=['),html.indexOf('].map(([k,n,u,g,fdc,off])'));
const keys=new Set([...cat.matchAll(/^\s*\['(\w+)'/gm)].map(m=>m[1]));
const IU_OK=new Set(['vitD','vitA','vitE']);
let bad=0; const fail=m=>{console.error('✗ '+m); bad++};
if(keys.size<20) fail(`found only ${keys.size} NUTRIENTS keys in index.html`);
for(const f of ['nutrients','med-interactions','supplements','stack-rules']){
  const seen=new Set();
  for(const x of read(f)){if(seen.has(x.id)) fail(`${f}: duplicate id ${x.id}`); seen.add(x.id)}
}
const seenKey=new Set();
for(const x of read('nutrients')){
  if(!keys.has(x.key)) fail(`nutrients/${x.id}: unknown key ${x.key}`);
  if(seenKey.has(x.key)) fail(`nutrients/${x.id}: key ${x.key} listed twice`); seenKey.add(x.key);
}
for(const x of read('med-interactions')) for(const k of x.nutrients) if(!keys.has(k)) fail(`med-interactions/${x.id}: unknown nutrient ${k}`);
for(const x of read('supplements')) for(const n of x.nut){
  if(!keys.has(n.k)) fail(`supplements/${x.id}: unknown nutrient ${n.k}`);
  if(n.u==='IU'&&!IU_OK.has(n.k)) fail(`supplements/${x.id}: IU only works for ${[...IU_OK].join(', ')}`);
}
const medIds=new Set(read('med-interactions').map(m=>m.id));
const checkMatcher=(id,w,m)=>{if(!m) return; for(const k in m.nut||{}) if(!keys.has(k)) fail(`stack-rules/${id}.${w}: unknown nutrient ${k}`);
  for(const x of m.meds||[]) if(!medIds.has(x)) fail(`stack-rules/${id}.${w}: no med-interactions id ${x}`);
  if(!m.any&&!m.kind&&!Object.keys(m.nut||{}).length&&!(m.names||[]).length&&!(m.meds||[]).length) fail(`stack-rules/${id}.${w}: matches nothing`)};
for(const r of read('stack-rules')){['a','b','unless'].forEach(w=>checkMatcher(r.id,w,r[w])); if(r.nut&&!keys.has(r.nut)) fail(`stack-rules/${r.id}: unknown nutrient ${r.nut}`)}
if(bad){console.error(`${bad} problem(s)`); process.exit(1)}
console.log('Data OK');
