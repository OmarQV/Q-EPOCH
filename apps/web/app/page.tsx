import { GateDemo } from "./components/GateDemo";
import { Scanner } from "./components/Scanner";
import { books, census, demoAgents, gate, hbar, payerName, short, type AgentRow } from "../lib/panel";

export const revalidate = 60; // live reads, cached for a minute

const ENS_APP = "https://sepolia.app.ens.domains";
const HASHSCAN = "https://hashscan.io/testnet";
const ETHERSCAN = "https://sepolia.etherscan.io";

function SectionHead({ n, kicker, title, accent }: { n: string; kicker: string; title: string; accent: string }) {
  return (
    <div className="section-head">
      <div className="kicker">
        {n} / {kicker}
      </div>
      <h2 className="display">
        {title} <span className="accent">{accent}</span>
      </h2>
    </div>
  );
}

function AgentCard({ a, allowed }: { a: AgentRow; allowed: boolean }) {
  const s = a.report?.signals;
  const ready = !!s?.qReady;
  const score = a.report?.score;
  return (
    <a className={`agent ${ready ? "ready" : "notready"}`} href={`${ENS_APP}/${a.name}?tab=records`} target="_blank" rel="noreferrer">
      <div className="agent-top">
        <span className="mono agent-name">{a.name}</span>
        <span className={`pill ${ready ? "pill-good" : "pill-bad"}`}>{ready ? "Q-READY" : "NOT READY"}</span>
      </div>
      <div className="agent-score">
        <b>{score ?? "—"}</b>
        <span>/100</span>
      </div>
      <div className="bar">
        <i style={{ width: `${score ?? 0}%` }} />
      </div>
      <div className="agent-meta">
        {ready ? `ML-DSA-65 · epoch ${s!.epoch}` : "classical key only"} · {allowed ? <span className="good">GATE pays it</span> : <span className="bad">GATE refuses it</span>}
      </div>
    </a>
  );
}

export default async function Home() {
  const agents = await demoAgents();
  const [ledger, g] = await Promise.all([books(), gate(agents)]);
  const allowed = new Set(g?.whitelist.map((w) => w.address.toLowerCase()) ?? []);
  const payer = payerName();
  const payerEpoch = agents.find((a) => a.name === payer)?.report?.signals.epoch ?? 1;
  const keysTopic = process.env.HCS_KEYS_TOPIC_ID;

  return (
    <>
      <nav className="nav">
        <a href="#top" className="brand">
          <img src="/mark.png" alt="" width={34} height={34} />
          <span>Q-EPOCH</span>
        </a>
        <div className="nav-links">
          <a href="#scanner">Scanner</a>
          <a href="#problem">Census</a>
          <a href="#demo">Live demo</a>
          <a href="#protocol">Protocol</a>
        </div>
        <a className="btn-ghost" href="https://github.com/OmarQV/Q-EPOCH" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <div className="badge">
            <span className="dot" /> Post-quantum readiness for AI agents · live on testnets
          </div>
          <h1 className="display hero-title">
            The pipe is quantum-safe.
            <br />
            <span className="accent">The wallet isn&apos;t.</span>
          </h1>
          <p className="lead">
            Q-EPOCH is an open protocol that <b>measures</b> how ready an AI agent is for quantum computers, <b>migrates</b> it to a post-quantum key without losing its name,
            and lets other agents <b>refuse to pay</b> the ones that aren&apos;t ready.
          </p>
          <Scanner examples={agents.map((a) => a.name)} />
          <div className="tech">
            <span>ENS · Sepolia</span>
            <span>Hedera · x402 · HCS</span>
            <span>Bloxchain</span>
            <span>ML-DSA-65</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden>
          <div className="ring r1" />
          <div className="ring r2" />
          <div className="ring r3" />
          <div className="sweep" />
          <img src="/logo-full.png" alt="" width={420} height={420} />
        </div>
      </header>

      <main>
        <section id="problem">
          <SectionHead n="02" kicker="The problem" title="Agents already speak post-quantum." accent="Their wallets don't." />
          <p className="section-lead">
            We scanned the public x402 Bazaar catalog on {census.snapshot}: {census.wallets.toLocaleString("en-US")} payout wallets and{" "}
            {census.tls.hosts.toLocaleString("en-US")} agent servers across 15 networks.
          </p>
          <div className="stats">
            <div className="stat good">
              <b>{census.tls.pqPct}%</b>
              <span>of agent servers already negotiate post-quantum TLS</span>
            </div>
            <div className="stat bad">
              <b>{census.classicalPct}%</b>
              <span>of payout wallets still sign with classical keys</span>
            </div>
            <div className="stat bad">
              <b>{census.exposedPct}%</b>
              <span>have already exposed their public key</span>
            </div>
            <div className="stat bad">
              <b>{census.evm.usdcExposedPct}%</b>
              <span>of USDC on EVM payout wallets sits behind an exposed key</span>
            </div>
          </div>
        </section>

        <section id="demo">
          <SectionHead n="03" kicker="Live demo" title="Alice only pays" accent="agents that are ready." />
          <p className="section-lead">
            Three demo agents, scanned live from their ENS names. {payer} has already rotated to a post-quantum key, and her spending runs through a Bloxchain governed account
            (GATE).
          </p>
          <div className="agents">
            {agents.map((a) => (
              <AgentCard key={a.name} a={a} allowed={!!a.report?.address && allowed.has(a.report.address.toLowerCase())} />
            ))}
          </div>
          {g ? (
            <GateDemo payer={payer} epoch={payerEpoch} account={g.account} payees={agents.map((a) => a.name).filter((n) => n !== payer)} />
          ) : (
            <p className="fine">GATE account not configured on this deployment.</p>
          )}
        </section>

        <section id="protocol">
          <SectionHead n="04" kicker="The protocol" title="Measure. Migrate." accent="Enforce." />
          <div className="steps">
            <div className="step-card">
              <div className="step-n">01</div>
              <h3>RADAR measures</h3>
              <p>A public 0–100 readiness score for any agent, by ENS name or address. Free preview; the ML-DSA-signed report costs 1 HBAR over x402.</p>
              <div className="step-foot">
                Hedera ·{" "}
                {ledger && (
                  <a href={`${HASHSCAN}/topic/${ledger.topic}/messages`} target="_blank" rel="noreferrer">
                    books on HCS ↗
                  </a>
                )}
              </div>
            </div>
            <div className="step-card">
              <div className="step-n">02</div>
              <h3>MIGRATE rotates</h3>
              <p>Pause, settle pending payments, sign an Epoch Rotation Statement with the old and the new key, move funds and update ENS. Same name, new key.</p>
              <div className="step-foot">
                ENS ·{" "}
                <a href={`${ENS_APP}/${payer}?tab=records`} target="_blank" rel="noreferrer">
                  {payer} records ↗
                </a>
                {keysTopic && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={`${HASHSCAN}/topic/${keysTopic}/messages`} target="_blank" rel="noreferrer">
                      keys on HCS ↗
                    </a>
                  </>
                )}
              </div>
            </div>
            <div className="step-card">
              <div className="step-n">03</div>
              <h3>GATE enforces</h3>
              <p>A governed account whose whitelist is rebuilt from ENS: only Q-READY payees. Retired keys lose the right to sign. Enforced on-chain.</p>
              <div className="step-foot">
                Bloxchain ·{" "}
                {g && (
                  <a href={`${ETHERSCAN}/address/${g.account}`} target="_blank" rel="noreferrer">
                    account {short(g.account)} ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="books">
          <SectionHead n="05" kicker="Self-funding" title="RADAR keeps" accent="its own books." />
          {ledger ? (
            <>
              <p className="section-lead">
                Every paid scan is written to the HCS topic{" "}
                <a href={`${HASHSCAN}/topic/${ledger.topic}/messages`} target="_blank" rel="noreferrer">
                  {ledger.topic}
                </a>
                . {ledger.own.length ? "Payments from our own test buyers are not counted as revenue." : "Our own test buyers are not filtered on this deployment."}
              </p>
              <div className="stats">
                <div className="stat good">
                  <b>{hbar(ledger.thirdParty.revenue)} ℏ</b>
                  <span>{ledger.own.length ? `third-party revenue · ${ledger.thirdParty.payers.length} payer(s)` : "revenue (test buyers included)"}</span>
                </div>
                <div className="stat">
                  <b>{hbar(ledger.all.cost)} ℏ</b>
                  <span>spent on inputs</span>
                </div>
                <div className="stat good">
                  <b>{hbar(ledger.thirdParty.margin)} ℏ</b>
                  <span>margin</span>
                </div>
                <div className="stat">
                  <b>{ledger.all.entries}</b>
                  <span>book entries, incl. our tests</span>
                </div>
              </div>
            </>
          ) : (
            <p className="fine">Books unavailable right now.</p>
          )}
        </section>
      </main>

      <footer className="footer">
        <img src="/mark.png" alt="" width={28} height={28} />
        <span>Q-EPOCH · quantum-ready, not quantum-proof · testnets only (Sepolia, Hedera testnet)</span>
        <a href="https://github.com/OmarQV/Q-EPOCH" target="_blank" rel="noreferrer">
          github.com/OmarQV/Q-EPOCH
        </a>
      </footer>
    </>
  );
}
