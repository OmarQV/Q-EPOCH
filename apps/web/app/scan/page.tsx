import { headers } from "next/headers";
import { isAddress } from "viem";

// Shows how to buy a scan. The scan itself is the paid x402 endpoint; this page never runs it for free.
export default async function ScanPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const valid = isAddress(q) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i.test(q);
  const param = isAddress(q) ? `address=${q}` : `name=${encodeURIComponent(q.toLowerCase())}`;
  const h = await headers();
  const url = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/api/scan?${param}`;

  return (
    <main className="scan-page">
      <p>
        <a href="/">← back</a>
      </p>
      <h1>Scan {valid ? q : "an agent"}</h1>
      {valid ? (
        <>
          <p className="note">RADAR sells this scan for 1 HBAR over x402 (Hedera testnet). Pay with any x402 client:</p>
          <pre className="code">pnpm pay-scan &quot;{url}&quot;</pre>
          <p className="note">
            The endpoint answers <code>402 Payment Required</code> with the payment terms. After settlement it returns the report, signed with RADAR&apos;s
            ML-DSA-65 key published at <code>radar.qepoch.eth</code>.
          </p>
          <p>
            <a href={url} target="_blank" rel="noreferrer">
              Open the x402 endpoint →
            </a>
          </p>
        </>
      ) : (
        <p className="bad">Enter an ENS name (name.eth) or a 0x address.</p>
      )}
    </main>
  );
}
