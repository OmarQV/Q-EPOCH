import { headers } from "next/headers";
import { isAddress } from "viem";
import { LangToggle, T } from "../../lib/i18n";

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
          <p><T k="scanp.sells" /></p>
          <div className="term">
            <div className="term-bar"><i /><i /><i /><span className="mono">terminal</span></div>
            <pre className="mono">pnpm pay-scan &quot;{url}&quot;</pre>
          </div>
          <p className="fine"><T k="scanp.after" /></p>
          <a className="btn-primary" href={url} target="_blank" rel="noreferrer"><T k="scanp.open" /></a>
        </div>
      ) : (
        <p className="bad"><T k="scanp.invalid" /></p>
      )}
    </main>
  );
}
