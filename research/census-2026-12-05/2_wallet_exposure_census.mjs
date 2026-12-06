// Multichain exposure census over the full x402 catalog snapshot (catalog.json)
import fs from 'node:fs';
const all=JSON.parse(fs.readFileSync('raw/catalog.json'));
const RPC={'eip155:8453':['https://base-rpc.publicnode.com','https://mainnet.base.org'],'eip155:137':['https://polygon-bor-rpc.publicnode.com'],'eip155:42161':['https://arbitrum-one-rpc.publicnode.com'],
'eip155:10':['https://optimism-rpc.publicnode.com'],'eip155:43114':['https://avalanche-c-chain-rpc.publicnode.com'],'eip155:56':['https://bsc-rpc.publicnode.com'],'eip155:1':['https://ethereum-rpc.publicnode.com'],
'eip155:480':['https://worldchain-mainnet.g.alchemy.com/public'],'eip155:42220':['https://forno.celo.org'],'eip155:143':['https://rpc.monad.xyz'],'eip155:1329':['https://evm-rpc.sei-apis.com'],'eip155:5042':['https://rpc.arc.network','https://rpc.mainnet.arc.network']};
const USDC=new Set(['0x833589fcd6edb6e08f4c7c32d4f71b54bda02913','0x3c499c542cef5e3811e1192ce70d8cc03d5c3359','0xaf88d065e77c8cc2239327c5edb3a432268e5831','0x0b2c639c533813f4aa9d7837caf62653d097ff85','0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e','0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48','0x79a02482a880bce3f13e09da970dc34db4cd24d1','0xceba9300f2b948710d2653dd7b07f33a8b32118c','0x754704bc059f8c67012fed69bc8a327a5aafb603','0xe15fc38f6d8c56af07bbcbe3baf5708a2bf42392','0x3600000000000000000000000000000000000000']);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function batch(urls,calls){for(let t=0;t<5;t++){const u=urls[t%urls.length];try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(calls.map((c,i)=>({jsonrpc:'2.0',id:i,...c})))});const j=await r.json();if(Array.isArray(j)&&j.every(x=>x.result!==undefined)){j.sort((a,b)=>a.id-b.id);return j.map(x=>x.result);}}catch{}await sleep(1000*(t+1));}return null;}
const per={};
for(const it of all) for(const a of it.accepts||[]){ if(!RPC[a.network]||!/^0x[0-9a-fA-F]{40}$/.test(a.payTo||''))continue; const m=(per[a.network]??=new Map()); const k=a.payTo.toLowerCase(); if(!m.has(k))m.set(k,new Set()); if(a.asset)m.get(k).add(a.asset.toLowerCase());}
const res={};
await Promise.all(Object.entries(per).map(async([net,m])=>{
 const s={unique:m.size,eoa:0,contract:0,exposed:0,usdcAll:0,usdcExposed:0,fail:0}; const list=[...m];
 for(let i=0;i<list.length;i+=10){const chunk=list.slice(i,i+10); const calls=[];
  for(const [a,assets] of chunk){const u=[...assets].find(x=>USDC.has(x)); calls.push({method:'eth_getCode',params:[a,'latest']},{method:'eth_getTransactionCount',params:[a,'latest']},u?{method:'eth_call',params:[{to:u,data:'0x70a08231'+a.slice(2).padStart(64,'0')},'latest']}:{method:'eth_chainId',params:[]});}
  const r=await batch(RPC[net],calls); if(!r){s.fail+=chunk.length;continue;}
  chunk.forEach(([a,assets],k)=>{const code=r[3*k],nonce=parseInt(r[3*k+1],16);const u=[...assets].find(x=>USDC.has(x));const bal=u&&r[3*k+2]&&r[3*k+2].length>4?Number(BigInt(r[3*k+2]))/1e6:0;
   s.usdcAll+=bal; if(code!=='0x'&&!code.startsWith('0xef0100')){s.contract++;return;} s.eoa++; if(nonce>0){s.exposed++;s.usdcExposed+=bal;}});
  await sleep(150);}
 res[net]=s;}));
let T={unique:0,eoa:0,contract:0,exposed:0,usdcAll:0,usdcExposed:0,fail:0};
for(const [n,s] of Object.entries(res).sort((a,b)=>b[1].unique-a[1].unique)){console.log(n,JSON.stringify({...s,usdcAll:Math.round(s.usdcAll),usdcExposed:Math.round(s.usdcExposed)}));for(const k in T)T[k]+=s[k];}
console.log('TOTAL',JSON.stringify({...T,usdcAll:Math.round(T.usdcAll),usdcExposed:Math.round(T.usdcExposed),pctEOA:(100*T.eoa/(T.eoa+T.contract)).toFixed(1),pctExposed:(100*T.exposed/T.eoa).toFixed(1),pctUsdcExposed:(100*T.usdcExposed/T.usdcAll).toFixed(1)}));
fs.writeFileSync('results/wallet_exposure.json',JSON.stringify({res,T},null,1));
