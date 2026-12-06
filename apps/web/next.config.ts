import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// Local dev reads the monorepo's root .env; on Vercel the variables come from the project settings.
const rootEnv = new URL("../../.env", import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const config: NextConfig = {
  transpilePackages: ["@qepoch/core"],
  serverExternalPackages: ["@hiero-ledger/sdk"],
};

export default config;
