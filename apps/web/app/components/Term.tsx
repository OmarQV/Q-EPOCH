"use client";
// Terminal-style command with a copy button.
import { useState } from "react";
import { useI18n } from "../../lib/i18n";

export function Term({ title, code }: { title: string; code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <div className="term">
      <div className="term-bar">
        <i />
        <i />
        <i />
        <span className="mono">{title}</span>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
        >
          {copied ? `✓ ${t("mcp.copied")}` : t("mcp.copy")}
        </button>
      </div>
      <pre className="mono">{code}</pre>
    </div>
  );
}
