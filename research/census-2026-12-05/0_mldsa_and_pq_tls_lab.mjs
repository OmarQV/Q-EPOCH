import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { randomBytes } from 'node:crypto';
import tls from 'node:tls';
const seed = randomBytes(32);
const k = ml_dsa65.keygen(seed);
const msg = new TextEncoder().encode('pay 10 to alice.qepoch.eth epoch=2 nonce=42');
let t=performance.now(); const sig = ml_dsa65.sign(msg, k.secretKey); const ts=performance.now()-t;
t=performance.now(); const ok = ml_dsa65.verify(sig, msg, k.publicKey); const tv=performance.now()-t;
const bad = msg.slice(); bad[4]^=1;
console.log({pk:k.publicKey.length, sig:sig.length, ok, tampered: ml_dsa65.verify(sig,bad,k.publicKey), sign_ms:ts.toFixed(1), verify_ms:tv.toFixed(1)});
const hosts=['cloudflare.com','www.google.com','github.com','api.coinbase.com','x402.org','ethglobal.com','hashscan.io','app.ens.domains','api.openai.com','api.anthropic.com','testnet.mirrornode.hedera.com','sepolia.infura.io'];
for (const h of hosts){
  await new Promise(r=>{
    const s=tls.connect({host:h,port:443,servername:h,ecdhCurve:'X25519MLKEM768',timeout:8000},()=>{
      console.log(h,'PQ-hybrid OK', s.getEphemeralKeyInfo?.()); s.end(); r();});
    s.on('error',e=>{console.log(h,'no PQ:',e.code||e.message); r();});
    s.on('timeout',()=>{console.log(h,'timeout'); s.destroy(); r();});
  });
}
