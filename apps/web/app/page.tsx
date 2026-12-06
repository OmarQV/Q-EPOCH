import { books, census, demoAgents, gate, hbar, short, type AgentRow } from "../lib/panel";

export const revalidate = 60; // live reads, cached for a minute

const ETHERSCAN = "https://sepolia.etherscan.io";
const ENS_APP = "https://sepolia.app.ens.domains";
const HASHSCAN = "https://hashscan.io/testnet";

function Stat({ value, label, tone }: { value: string; label: string; tone: "ok" | "bad" }) {
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function AgentCard({ a, gated }: { a: AgentRow; gated: boolean }) {
  const r = a.report;
  const s = r?.signals;
  const ready = !!s?.qReady;
  return (
    <a className={`agent ${ready ? "ready" : "notready"}`} href={`${ENS_APP}/${a.name}?tab=records`} target="_blank" rel="noreferrer">
      <div className="agent-head">
        <span className="agent-name">{a.name}</span>
        <span className={`badge ${ready ? "ok" : "bad"}`}>{ready ? "Q-READY" : "not ready"}</span>
      </div>
      <div className="agent-score">
        {r ? r.score : "—"}
        <span>/100</span>
      </div>
      {s ? (
        <ul className="signals">
          <li className={s.keyExposed ? "bad" : "ok"}>{s.keyExposed ? "classical key exposed" : "classical key not exposed"}</li>
          <li className={ready ? "ok" : "bad"}>{ready ? `ML-DSA-65 key · epoch ${s.epoch}` : "no post-quantum key"}</li>
          <li className={s.rotationValid ? "ok" : "dim"}>{s.rotationValid ? "rotation statement verified" : "no rotation yet"}</li>
          <li className={s.gateActive ? "ok" : "dim"}>{s.gateActive ? "pays through a GATE" : "no GATE"}</li>
          {gated && <li className="ok">GATE accepts payments to it</li>}
        </ul>
      ) : (
        <p className="dim">scan unavailable right now</p>
      )}
    </a>
  );
}

export default async function Home() {
  const agents = await demoAgents();
  const [ledger, g] = await Promise.all([books(), gate(agents)]);
  const allowed = new Set(g?.whitelist.map((w) => w.address.toLowerCase()) ?? []);

  return (
    <main>
      <header className="hero">
        <img src="/logo.png" alt="Q-EPOCH logo" width={88} height={88} />
        <div>
          <h1>Q-EPOCH</h1>
          <p className="tagline">An open protocol that measures, migrates and enforces post-quantum readiness for AI agents.</p>
          <p className="motto">The pipe is quantum-safe. The wallet isn&apos;t.</p>
        </div>
      </header>

      <section>
        <h2>
          <span className="step">01</span> RADAR · the census
        </h2>
        <p className="note">
          Snapshot of the public x402 Bazaar catalog, {census.snapshot}: {census.wallets.toLocaleString("en-US")} payout wallets and {census.tls.hosts.toLocaleString("en-US")} agent servers.
        </p>
        <div className="stats">
          <Stat tone="ok" value={`${census.tls.pqPct}%`} label="of agent servers already negotiate post-quantum TLS (X25519MLKEM768)" />
          <Stat tone="bad" value={`${census.classicalPct}%`} label="of payout wallets still sign with classical keys (ECDSA / Ed25519)" />
          <Stat tone="bad" value={`${census.exposedPct}%`} label="of payout wallets have already exposed their public key" />
          <Stat tone="bad" value={`${census.evm.usdcExposedPct}%`} label="of USDC on EVM payout wallets sits behind an exposed key" />
        </div>
      </section>

      <section>
        <h2>
          <span className="step">02</span> Demo agents, scanned live
        </h2>
        <p className="note">Q-READY records are read from ENS (Sepolia). The score is the public P3 formula. Anyone can recompute it.</p>
        <div className="agents">
          {agents.map((a) => (
            <AgentCard key={a.name} a={a} gated={!!a.report?.address && allowed.has(a.report.address.toLowerCase())} />
          ))}
        </div>
      </section>

      <section className="two">
        <div className="panel">
          <h2>
            <span className="step">03</span> Scan your agent
          </h2>
          <p className="note">1 HBAR over x402 on Hedera testnet. You get a readiness report signed by RADAR with ML-DSA-65.</p>
          <form action="/scan" method="get" className="scan">
            <input name="q" placeholder="name.eth or 0x… address" required aria-label="ENS name or address" />
            <button type="submit">Scan</button>
          </form>
        </div>

        <div className="panel">
          <h2>
            <span className="step">04</span> GATE · Bloxchain
          </h2>
          {g ? (
            <>
              <p className="note">
                Governed account{" "}
                <a href={`${ETHERSCAN}/address/${g.account}`} target="_blank" rel="noreferrer">
                  {short(g.account)}
                </a>{" "}
                on Sepolia. It pays only Q-READY agents. Retired keys lose the signing role.
              </p>
              <ul className="list">
                {g.whitelist.map((w) => (
                  <li key={w.address}>
                    <span className="ok">allowed</span> {w.name ?? short(w.address)}
                  </li>
                ))}
                {agents
                  .filter((a) => a.report?.address && !allowed.has(a.report.address.toLowerCase()))
                  .map((a) => (
                    <li key={a.name}>
                      <span className="bad">rejected</span> {a.name}
                    </li>
                  ))}
              </ul>
            </>
          ) : (
            <p className="dim">GATE account not configured.</p>
          )}
        </div>
      </section>

      <section>
        <h2>
          <span className="step">05</span> RADAR&apos;s books on Hedera
        </h2>
        {ledger ? (
          <>
            <p className="note">
              Every paid scan is logged to the HCS topic{" "}
              <a href={`${HASHSCAN}/topic/${ledger.topic}/messages`} target="_blank" rel="noreferrer">
                {ledger.topic}
              </a>
              . Income from our own test buyers is not counted as revenue.
            </p>
            <div className="stats">
              <Stat tone="ok" value={`${hbar(ledger.thirdParty.revenue)} ℏ`} label={ledger.own.length ? `third-party revenue · ${ledger.thirdParty.payers.length} payer(s)` : "revenue (own test buyers not filtered)"} />
              <Stat tone="bad" value={`${hbar(ledger.all.cost)} ℏ`} label="spent on inputs" />
              <Stat tone="ok" value={`${hbar(ledger.thirdParty.margin)} ℏ`} label="margin" />
              <Stat tone="ok" value={`${ledger.all.entries}`} label="book entries (all, incl. our tests)" />
            </div>
          </>
        ) : (
          <p className="dim">Books unavailable right now.</p>
        )}
      </section>

      <footer>
        Quantum-ready, not quantum-proof. Testnets only (Sepolia, Hedera testnet). ·{" "}
        <a href="https://github.com/OmarQV/Q-EPOCH" target="_blank" rel="noreferrer">
          github.com/OmarQV/Q-EPOCH
        </a>
      </footer>
    </main>
  );
}
