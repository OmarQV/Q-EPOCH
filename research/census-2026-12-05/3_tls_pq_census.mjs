import tls from 'node:tls'; import fs from 'node:fs';
const all=JSON.parse(fs.readFileSync('raw/catalog.json')); const hosts=new Set();
for(const it of all){try{const u=new URL(it.resource||'');if(u.protocol==='https:')hosts.add(u.hostname)}catch{}}
const list=[...hosts]; console.log('unique https hosts',list.length);
const probe=h=>new Promise(res=>{const s=tls.connect({host:h,port:443,servername:h,ecdhCurve:'X25519MLKEM768',timeout:6000},()=>{res('pq');s.end()});s.on('error',e=>res(/handshake|alert/i.test(e.message)?'nopq':'err'));s.on('timeout',()=>{res('err');s.destroy()})});
const out={pq:0,nopq:0,err:0};
for(let i=0;i<list.length;i+=30){(await Promise.all(list.slice(i,i+30).map(probe))).forEach(r=>out[r]++);}
console.log(JSON.stringify(out),'pctPQ',(100*out.pq/(out.pq+out.nopq)).toFixed(1));
fs.writeFileSync('results/tls_pq.json',JSON.stringify(out));
