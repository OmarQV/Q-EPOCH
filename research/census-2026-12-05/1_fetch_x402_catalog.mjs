// Full catalog: network distribution + unique payTo per network
import fs from 'node:fs';
const all=[]; let off=0;
for(;;){const r=await fetch(`https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources?limit=100&offset=${off}`); if(!r.ok){console.error('http',r.status,off);break;}
 const j=await r.json(); const it=j.items||[]; all.push(...it); if(it.length<100||off>20000)break; off+=100;}
const nets={}, pay={};
for(const it of all) for(const a of it.accepts||[]){nets[a.network]=(nets[a.network]||0)+1;(pay[a.network]??=new Set()).add(a.payTo);}
console.log('resources',all.length);
console.log(Object.entries(nets).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`${n}: ${c} accepts, ${pay[n].size} payTo`).join('\n'));
fs.mkdirSync('raw',{recursive:true}); fs.writeFileSync('raw/catalog.json',JSON.stringify(all));
