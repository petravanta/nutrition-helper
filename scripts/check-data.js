// Checks what the JSON Schemas can't: unique ids, and nutrient keys that exist in the app's NUTRIENTS catalog.
// Run: node scripts/check-data.js
const fs=require('fs'), path=require('path');
const root=path.join(__dirname,'..'), read=f=>JSON.parse(fs.readFileSync(path.join(root,'data',f+'.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cat=html.slice(html.indexOf('const NUTRIENTS=['),html.indexOf('].map(([k,n,u,g,fdc,off])'));
const keys=new Set([...cat.matchAll(/^\s*\['(\w+)'/gm)].map(m=>m[1]));
const IU_OK=new Set(['vitD','vitA','vitE']);
let bad=0; const fail=m=>{console.error('✗ '+m); bad++};
if(keys.size<20) fail(`found only ${keys.size} NUTRIENTS keys in index.html`);
for(const f of ['nutrients','med-interactions','supplements']){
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
if(bad){console.error(`${bad} problem(s)`); process.exit(1)}
console.log('Data OK');
