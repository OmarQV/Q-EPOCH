# Agent quantum-exposure census · snapshot Dec 5, 2026

Exploratory research scripts written during the hackathon (Dec 5, 2026). They will be ported into `packages/core` (RADAR) as tested modules.

## How to reproduce
```bash
cd research/census-2026-12-05
node 1_fetch_x402_catalog.mjs      # → raw/catalog.json (gitignored, tens of MB)
node 2_wallet_exposure_census.mjs  # → results/wallet_exposure.json
node 3_tls_pq_census.mjs           # → results/tls_pq.json   (needs Node with OpenSSL ≥ 3.5)
node 0_mldsa_and_pq_tls_lab.mjs    # ML-DSA-65 sizes/timings + PQ TLS probe (needs @noble/post-quantum)
```
Source: the public x402 Bazaar discovery API (`api.cdp.coinbase.com/platform/v2/x402/discovery/resources`), up to the 20,200-resource read cap, plus public RPCs.

## Results
| Measurement | Result |
|---|---|
| x402 resources read | ≥ 20,200 across 40+ network ids |
| Unique HTTPS hosts | 2,777 → **91.4%** negotiate `X25519MLKEM768` (2,402 / 2,627 reachable) |
| Unique EVM payout wallets (11 chains measured; Arc RPC failed) | 2,138 → 95.6% EOAs · **39.8%** of EOAs have an exposed public key (nonce > 0) |
| USDC held by EVM payout wallets | $104,031 → **$72,077 (69.3%)** in exposed wallets |
| Base alone | 1,683 wallets · 737 exposed · $63,153 / $94,904 |
| Solana 354 · Algorand 16 · Stellar 8 · Hedera 1 | Address = Ed25519 public key → **exposed by design** |
| Wallets with a publicly visible key | **1,177 / 2,517 (46.8%)** |
| Wallets confirmed on classical keys | **2,386 / 2,517 (94.8%)** (the rest are contracts not inspected) |

ML-DSA-65 (`@noble/post-quantum` 0.7.1): 1,952-byte public key, 3,309-byte signature, ~32 ms to sign and ~5 ms to verify. A tampered message is rejected.

## Limits (be honest)
- This is a snapshot, not a live index. Numbers change daily.
- An exposed key does **not** mean funds are at risk today. It means the wallet is first in line once a cryptographically relevant quantum computer exists.
- A nonce-0 address is not "safe" either: its key is exposed on its first spend.
- The 92 contract payout wallets were not inspected for PQ signature schemes.
