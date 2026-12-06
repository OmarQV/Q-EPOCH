// Local .env access for scripts. Values are never printed.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { Hex } from "viem";

const ENV = new URL("../../../.env", import.meta.url);

export function loadEnv(): Record<string, string> {
  const lines = readFileSync(ENV, "utf8").split(/\r?\n/);
  return Object.fromEntries(
    lines.filter((l) => /^[A-Z0-9_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
  );
}

/** Private keys and seeds as 0x-prefixed hex (MetaMask exports them without the prefix). */
export function hexSecret(env: Record<string, string>, name: string): Hex {
  const v = env[name] ?? "";
  const hex = v.startsWith("0x") ? v : `0x${v}`;
  if (!/^0x[0-9a-fA-F]{64}$/.test(hex)) throw new Error(`${name} missing or not 32-byte hex in .env`);
  return hex as Hex;
}

/** Writes a non-secret value (e.g. a topic id) into .env, replacing an existing line or appending one. */
export function setEnvValue(name: string, value: string): void {
  const text = readFileSync(ENV, "utf8");
  const line = new RegExp(`^${name}=.*$`, "m");
  writeFileSync(ENV, line.test(text) ? text.replace(line, `${name}=${value}`) : `${text.replace(/\n?$/, "\n")}${name}=${value}\n`);
}

/** Fills empty or missing test secrets with fresh random 32-byte values. Returns the names it generated. */
export function ensureTestSecrets(names: string[]): string[] {
  const env = loadEnv();
  const todo = names.filter((n) => !env[n]);
  if (!todo.length) return [];
  let text = readFileSync(ENV, "utf8");
  for (const n of todo) {
    const value = `0x${randomBytes(32).toString("hex")}`;
    const line = new RegExp(`^${n}=.*$`, "m");
    text = line.test(text) ? text.replace(line, `${n}=${value}`) : `${text.replace(/\n?$/, "\n")}${n}=${value}\n`;
  }
  writeFileSync(ENV, text);
  return todo;
}
