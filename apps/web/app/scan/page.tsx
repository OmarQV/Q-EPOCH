import { headers } from "next/headers";
import { isAddress } from "viem";
import { LangToggle, T } from "../../lib/i18n";
import { Term } from "../components/Term";

// Shows how to buy a scan. The scan itself is the paid x402 endpoint; this page never runs it for free.
export default async function ScanPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const valid = isAddress(q) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i.test(q);
  const param = isAddress(q) ? `address=${q}` : `name=${encodeURIComponent(q.toLowerCase())}`;
  const h = await headers();
  const url = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/api/scan?${param}`;

  return (
    <main className="scan-page">
      <div className="scan-top">
        <a href="/"><T k="scanp.back" /></a>
        <LangToggle />
      </div>
      <div className="kicker">x402 · Hedera testnet · ML-DSA-65</div>
      <h1 className="display scan-h">
        <T k="scanp.title" /> <span className="accent mono-break">{valid ? q : <T k="scanp.any" />}</span>
      </h1>
      {valid ? (
        <div className="scan-box">
          <p><T k="scanp.sells" /> <T k="scanp.agents" /></p>
          <p className="fine"><T k="scanp.buy" /></p>
          <Term title="pnpm · x402 client" code={`pnpm pay-scan "${url}"`} />
          <p className="fine"><T k="scanp.open" /></p>
          <Term title="curl" code={`curl -i "${url}"`} />
          <p className="fine"><T k="scanp.after" /></p>
        </div>
      ) : (
        <p className="bad"><T k="scanp.invalid" /></p>
      )}
    </main>
  );
}
