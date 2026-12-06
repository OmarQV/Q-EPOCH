// RADAR census: per-agent probes (payout wallet exposure, PQ TLS) and the network-wide summary.
import tls from "node:tls";
import { erc20Abi, type Address, type Hex, type PublicClient } from "viem";

export type WalletKind = "contract" | "eoa";

/** EIP-7702 delegated EOAs (code 0xef0100…) still sign with their ECDSA key, so they count as EOAs. */
export function walletKind(code: Hex | undefined): WalletKind {
  return !code || code === "0x" || code.startsWith("0xef0100") ? "eoa" : "contract";
}

export interface WalletScan {
  address: Address;
  kind: WalletKind;
  nonce: number;
  exposed: boolean; // an EOA that has sent a tx has revealed its public key on-chain
  usdc: number;
}

export async function scanEvmWallet(client: PublicClient, address: Address, usdc?: Address): Promise<WalletScan> {
  const [code, nonce, raw] = await Promise.all([
    client.getCode({ address }),
    client.getTransactionCount({ address }),
    usdc ? client.readContract({ address: usdc, abi: erc20Abi, functionName: "balanceOf", args: [address] }) : 0n,
  ]);
  const kind = walletKind(code);
  return { address, kind, nonce, exposed: kind === "eoa" && nonce > 0, usdc: Number(raw) / 1e6 };
}

export type TlsResult = "pq" | "nopq" | "err";

/** Offers only X25519MLKEM768: a completed handshake means the server speaks hybrid PQ TLS. Needs OpenSSL ≥ 3.5 (Node 24). */
export function probePqTls(host: string, timeoutMs = 6000): Promise<TlsResult> {
  return new Promise((resolve) => {
    const s = tls.connect({ host, port: 443, servername: host, ecdhCurve: "X25519MLKEM768", timeout: timeoutMs }, () => {
      resolve("pq");
      s.end();
    });
    s.on("error", (e) => resolve(/handshake|alert/i.test(e.message) ? "nopq" : "err"));
    s.on("timeout", () => {
      resolve("err");
      s.destroy();
    });
  });
}

export interface NetworkTally {
  unique: number;
  eoa: number;
  contract: number;
  exposed: number;
  usdcAll: number;
  usdcExposed: number;
  fail: number;
}

export interface CensusInput {
  snapshot: string; // ISO date of the catalog snapshot
  evm: Record<string, NetworkTally>; // CAIP-2 network id → tally
  ed25519: Record<string, number>; // non-EVM chains whose address IS the public key → wallet count
  tls: { pq: number; nopq: number; err: number };
}

const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);

export function summarizeCensus(c: CensusInput) {
  const evm = Object.values(c.evm);
  const sum = (k: keyof NetworkTally) => evm.reduce((a, t) => a + t[k], 0);
  const ed = Object.values(c.ed25519).reduce((a, b) => a + b, 0);
  const wallets = sum("unique") + ed;
  const exposed = sum("exposed") + ed;
  const classical = sum("eoa") + ed;
  return {
    snapshot: c.snapshot,
    wallets,
    exposedWallets: exposed,
    exposedPct: pct(exposed, wallets),
    classicalWallets: classical,
    classicalPct: pct(classical, wallets),
    evm: {
      networks: Object.keys(c.evm).length,
      wallets: sum("unique"),
      eoaPct: pct(sum("eoa"), sum("eoa") + sum("contract")),
      exposedEoaPct: pct(sum("exposed"), sum("eoa")),
      usdcTotal: Math.round(sum("usdcAll")),
      usdcExposed: Math.round(sum("usdcExposed")),
      usdcExposedPct: pct(sum("usdcExposed"), sum("usdcAll")),
      failed: sum("fail"),
    },
    ed25519: c.ed25519,
    tls: { ...c.tls, hosts: c.tls.pq + c.tls.nopq + c.tls.err, pqPct: pct(c.tls.pq, c.tls.pq + c.tls.nopq) },
    byNetwork: Object.fromEntries(
      Object.entries(c.evm).map(([n, t]) => [n, { wallets: t.unique, exposed: t.exposed, usdcExposed: Math.round(t.usdcExposed) }]),
    ),
  };
}

export type CensusSummary = ReturnType<typeof summarizeCensus>;
