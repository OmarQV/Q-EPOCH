"use client";
// "Connect via MCP" button + side drawer: pick an agent, copy its config, ask it something.
import Image from "next/image";
import { useEffect, useState } from "react";
import { useI18n } from "../../lib/i18n";

type Client = { id: string; name: string; icon: string; where: string; snippet: (url: string) => string };
const CLIENTS: Client[] = [
  { id: "claude-code", name: "Claude Code", icon: "/mcp/claude-code.png", where: "terminal", snippet: (u) => `claude mcp add --transport http qepoch ${u}` },
  { id: "claude", name: "Claude Desktop", icon: "/mcp/claude.svg", where: "Settings → Connectors → Add custom connector", snippet: (u) => u },
  { id: "codex", name: "Codex", icon: "/mcp/codex.png", where: "~/.codex/config.toml", snippet: (u) => `[mcp_servers.qepoch]\nurl = "${u}"` },
  { id: "cursor", name: "Cursor", icon: "/mcp/cursor.svg", where: ".cursor/mcp.json", snippet: (u) => JSON.stringify({ mcpServers: { qepoch: { url: u } } }, null, 2) },
  { id: "vscode", name: "VS Code", icon: "/mcp/vscode.png", where: ".vscode/mcp.json", snippet: (u) => JSON.stringify({ servers: { qepoch: { type: "http", url: u } } }, null, 2) },
  { id: "gemini", name: "Gemini CLI", icon: "/mcp/gemini-cli.svg", where: "~/.gemini/settings.json", snippet: (u) => JSON.stringify({ mcpServers: { qepoch: { httpUrl: u } } }, null, 2) },
];

export function McpPanel() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(CLIENTS[0]);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("/api/mcp");
  useEffect(() => setUrl(`${location.origin}/api/mcp`), []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);
  const code = pick.snippet(url);
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <>
      <button type="button" className="btn-mcp" onClick={() => setOpen(true)}>
        <Image className="mcp-mark" src="/mcp/mcp.svg" alt="" width={17} height={17} unoptimized /> {t("mcp.button")}
      </button>
      <div className={`drawer-veil ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open} aria-label={t("mcp.title")}>
        <div className="drawer-head">
          <div>
            <div className="kicker">MCP · Streamable HTTP</div>
            <h3 className="display">{t("mcp.title")}</h3>
          </div>
          <button type="button" className="drawer-x" onClick={() => setOpen(false)} aria-label={t("mcp.close")}>
            ✕
          </button>
        </div>
        <p className="drawer-lead">{t("mcp.lead")}</p>

        <div className="mcp-step">
          <span className="num">1</span> {t("mcp.s1")}
        </div>
        <div className="clients">
          {CLIENTS.map((c) => (
            <button key={c.id} type="button" className={`client ${pick.id === c.id ? "on" : ""}`} onClick={() => setPick(c)}>
              <Image className="client-logo" src={c.icon} alt="" width={34} height={34} unoptimized />
              {c.name}
            </button>
          ))}
        </div>

        <div className="mcp-step">
          <span className="num">2</span> {t("mcp.s2")} <span className="mono where">{pick.where}</span>
        </div>
        <div className="term" key={pick.id}>
          <div className="term-bar">
            <i />
            <i />
            <i />
            <span className="mono">{pick.name}</span>
            <button type="button" onClick={copy}>
              {copied ? `✓ ${t("mcp.copied")}` : t("mcp.copy")}
            </button>
          </div>
          <pre className="mono">{code}</pre>
        </div>

        <div className="mcp-step">
          <span className="num">3</span> {t("mcp.s3")}
        </div>
        <div className="bubble">{t("mcp.ask")}</div>

        <div className="mcp-step">{t("mcp.tools")}</div>
        <ul className="tools">
          <li>
            <code>scan_agent</code> {t("mcp.t.scan")}
          </li>
          <li>
            <code>gate_check</code> {t("mcp.t.gate")}
          </li>
          <li>
            <code>census</code> {t("mcp.t.census")}
          </li>
        </ul>
      </aside>
    </>
  );
}
