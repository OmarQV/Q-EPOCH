import { GateDemo } from "./components/GateDemo";
import { McpPanel } from "./components/McpPanel";
import { Migrate } from "./components/Migrate";
import { Scanner } from "./components/Scanner";
import { LangToggle, T } from "../lib/i18n";
import { books, census, demoAgents, gate, hbar, payerName, short, type AgentRow } from "../lib/panel";

export const revalidate = 60; // live reads, cached for a minute

const ENS_APP = "https://sepolia.app.ens.domains";
const HASHSCAN = "https://hashscan.io/testnet";
const ETHERSCAN = "https://sepolia.etherscan.io";

type K = Parameters<typeof T>[0]["k"];
function SectionHead({ n, kicker, t1, t2 }: { n: string; kicker: K; t1: K; t2: K }) {
  return (
    <div className="section-head">
      <div className="kicker">
        {n} / <T k={kicker} />
      </div>
      <h2 className="display">
        <T k={t1} /> <span className="accent"><T k={t2} /></span>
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
        {ready ? `ML-DSA-65 · epoch ${s!.epoch}` : <T k="demo.classical" />} ·{" "}
        {allowed ? <span className="good"><T k="demo.gatepays" /></span> : <span className="bad"><T k="demo.gaterefuses" /></span>}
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
          <img src="/mark.png" alt="" width={32} height={32} />
          <span>Q-EPOCH</span>
        </a>
        <div className="nav-links">
          <a href="#scanner"><T k="nav.scanner" /></a>
          <a href="#demo"><T k="nav.demo" /></a>
          <a href="#migrate"><T k="nav.migrate" /></a>
          <a href="#problem"><T k="nav.census" /></a>
          <a href="#protocol"><T k="nav.protocol" /></a>
        </div>
        <LangToggle />
        <McpPanel />
        <a className="btn-ghost" href="https://github.com/OmarQV/Q-EPOCH" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <div className="badge">
            <span className="dot" /> <T k="hero.badge" />
          </div>
          <h1 className="display hero-title">
            <T k="hero.t1" />
            <br />
            <span className="accent"><T k="hero.t2" /></span>
          </h1>
          <p className="lead"><T k="hero.lead" /></p>
          <Scanner examples={[...agents.map((a) => a.name), "vitalik.eth"]} />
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
        <section id="demo" className="panel">
          <SectionHead n="02" kicker="demo.kicker" t1="demo.t1" t2="demo.t2" />
          <p className="section-lead"><T k="demo.lead" /></p>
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

        <section id="migrate" className="panel">
          <SectionHead n="03" kicker="mig.kicker" t1="mig.t1" t2="mig.t2" />
          <p className="section-lead"><T k="mig.lead" /></p>
          <Migrate />
        </section>

        <section id="ens">
          <div className="ticket">
            <div className="ticket-stub">
              <span className="mono">{"ENS"}</span>
              <b className="display"><T k="ens.stub" /></b>
              <span className="mono">EPOCH 2 →</span>
            </div>
            <div className="ticket-body">
              <div className="kicker"><T k="ens.kicker" /></div>
              <h2 className="display"><T k="ens.title" /></h2>
              <p><T k="ens.body" /></p>
              <div className="ticket-cta">
                <a className="btn-primary" href="https://app.ens.domains" target="_blank" rel="noreferrer"><T k="ens.get" /></a>
                <a className="btn-ghost" href="https://sepolia.app.ens.domains" target="_blank" rel="noreferrer"><T k="ens.try" /></a>
              </div>
            </div>
            <div className="barcode" aria-hidden />
          </div>
        </section>

        <section id="problem">
          <SectionHead n="04" kicker="problem.kicker" t1="problem.t1" t2="problem.t2" />
          <p className="section-lead">
            <T k="problem.lead" vars={{ date: census.snapshot, wallets: census.wallets.toLocaleString("en-US"), hosts: census.tls.hosts.toLocaleString("en-US") }} />
          </p>
          <div className="stats">
            <div className="stat good">
              <b>{census.tls.pqPct}%</b>
              <span><T k="problem.s1" /></span>
            </div>
            <div className="stat bad">
              <b>{census.classicalPct}%</b>
              <span><T k="problem.s2" /></span>
            </div>
            <div className="stat bad">
              <b>{census.exposedPct}%</b>
              <span><T k="problem.s3" /></span>
            </div>
            <div className="stat bad">
              <b>{census.evm.usdcExposedPct}%</b>
              <span><T k="problem.s4" /></span>
            </div>
          </div>
        </section>

        <section id="protocol">
          <SectionHead n="05" kicker="proto.kicker" t1="proto.t1" t2="proto.t2" />
          <div className="steps">
            <div className="step-card">
              <div className="step-n">01</div>
              <h3><T k="proto.r.h" /></h3>
              <p><T k="proto.r.p" /></p>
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
              <h3><T k="proto.m.h" /></h3>
              <p><T k="proto.m.p" /></p>
              <div className="step-foot">
                ENS ·{" "}
                <a href={`${ENS_APP}/${payer}?tab=records`} target="_blank" rel="noreferrer">
                  {payer} records ↗
                </a>
                {keysTopic && (
                  <>
                    {" "}·{" "}
                    <a href={`${HASHSCAN}/topic/${keysTopic}/messages`} target="_blank" rel="noreferrer">
                      keys on HCS ↗
                    </a>
                  </>
                )}
              </div>
            </div>
            <div className="step-card">
              <div className="step-n">03</div>
              <h3><T k="proto.g.h" /></h3>
              <p><T k="proto.g.p" /></p>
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
          <SectionHead n="06" kicker="books.kicker" t1="books.t1" t2="books.t2" />
          {ledger ? (
            <>
              <p className="section-lead">
                <T k="books.lead" vars={{ topic: ledger.topic }} />{" "}
                <a href={`${HASHSCAN}/topic/${ledger.topic}/messages`} target="_blank" rel="noreferrer">HashScan ↗</a>{" "}
                <T k={ledger.own.length ? "books.own" : "books.noown"} />
              </p>
              <div className="stats">
                <div className="stat good">
                  <b>{hbar(ledger.thirdParty.revenue)} ℏ</b>
                  <span>{ledger.own.length ? <T k="books.rev" vars={{ n: ledger.thirdParty.payers.length }} /> : <T k="books.revall" />}</span>
                </div>
                <div className="stat">
                  <b>{hbar(ledger.all.cost)} ℏ</b>
                  <span><T k="books.cost" /></span>
                </div>
                <div className="stat good">
                  <b>{hbar(ledger.thirdParty.margin)} ℏ</b>
                  <span><T k="books.margin" /></span>
                </div>
                <div className="stat">
                  <b>{ledger.all.entries}</b>
                  <span><T k="books.entries" /></span>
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
        <span>Q-EPOCH · <T k="footer" /></span>
        <a href="https://github.com/OmarQV/Q-EPOCH" target="_blank" rel="noreferrer">
          github.com/OmarQV/Q-EPOCH
        </a>
      </footer>
    </>
  );
}
