# Stack técnico y arquitectura de Q-EPOCH
**Versiones verificadas en npm el 5 dic 2026, noche.** Antes de instalar, volver a comprobar que siguen siendo las últimas; Bloxchain **exige** la última versión.

---

## 1. Decisiones (y por qué)

| Decisión | Elección | Por qué |
|---|---|---|
| Lenguaje | **TypeScript** en todo el proyecto | Un solo lenguaje para el SDK, la API, la web y los scripts. Todos los SDK de los sponsors son TS |
| Runtime | **Node 24** (con OpenSSL ≥ 3.5) | Es lo que permite probar TLS con `X25519MLKEM768`; ya está probado en esta PC (Node 24.22.1 / OpenSSL 3.5.9) |
| Monorepo | **pnpm workspaces** (o npm workspaces si pnpm da problemas) | 1 repo, 3 paquetes, sin herramientas extra |
| Web + API | **Next.js 16** (App Router), desplegado en **Vercel** | El panel y la API pagada (`/api/scan`) en un solo deploy; la URL en vivo que exigen ENS y la final |
| Base de datos | **Ninguna** | El estado vive on-chain (ENS, HCS, Bloxchain) y en JSON versionados. Menos piezas que se caigan |
| Tests | **Vitest** | Rápido y nativo en TS. Los tests visibles suman en *Technicality* |
| Contratos propios | **Ninguno** | Bloxchain y ENS ya traen sus contratos. No escribimos Solidity |

---

## 2. Librerías (versión vigente al 5 dic)

| Para qué | Paquete | Versión |
|---|---|---|
| ML-DSA-65 (firmas post-cuánticas) | `@noble/post-quantum` | 0.7.1 |
| keccak / hashes | `@noble/hashes` | 2.4.0 |
| EVM: lecturas multired y escrituras en Sepolia | `viem` | 2.58.x |
| ENS v2 (escritura de registros) | `@ensdomains/ensjs` (helpers en `@ensdomains/ensjs/wallet/v2`) | 5.4.0 |
| Hedera (cuentas, HCS) | `@hiero-ledger/sdk` (sucesor de `@hashgraph/sdk` 2.81) | 2.91.0 |
| x402 v2 (cobro y pago) | `@x402/core`, `@x402/next`, `@x402/fetch`, `@x402/hedera` | 2.33.0 |
| Facilitador x402 en Hedera | **Blocky402** hosted: `https://api.testnet.blocky402.com`, red `hedera:testnet`, **sin API key** (verificado con `/supported`) | — |
| Bloxchain | `@bloxchain/sdk` · `@bloxchain/contracts` | **2.0.2 · 2.0.0** (direcciones oficiales actualizadas el 2 dic) |
| Servidor MCP | `@modelcontextprotocol/sdk` | 1.32.x |
| Web | `next` · `react` | 16.5 |
| Tests / ejecución | `vitest` · `tsx` | 5.1 · 4.23 |

> Si `@x402/hedera` depende de `@hashgraph/sdk` y choca con `@hiero-ledger/sdk`, **usar el que pida `@x402/hedera`**. No pelear con versiones.

---

## 3. Redes

| Red | Para qué | Escribimos | Costo |
|---|---|---|---|
| **Ethereum Sepolia** | ENS (ENSv2) + cuenta gobernada Bloxchain | Sí | ETH de faucet (gratis) |
| **Hedera testnet** (mainnet opcional) | RADAR cobra, paga y escribe su libro en HCS | Sí | HBAR de testnet (gratis en el portal) |
| Base, Polygon, Arbitrum, Optimism, Avalanche, BSC, Ethereum, World Chain, Celo, Monad, Sei | Solo **lectura**, para el censo | No | Gratis (RPC públicos) |
| Solana, Stellar, Algorand, Hedera mainnet | Solo lectura (la llave es la dirección) | No | Gratis |

**Direcciones clave en Sepolia** (de las docs oficiales, 5 dic):

| Contrato | Dirección |
|---|---|
| ENS Universal Resolver (**no fijarla en el código**: viem la resuelve) | `0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe` |
| ENS ETHRegistrar (v2) | `0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3` |
| ENS PublicResolverV2 | `0xdc4a563d00f5c3012b699794eb9e13a561be386f` |
| MockUSDC (cuota de registro ENS en Sepolia; `mint` libre) | `0x240b0316df57887dbbe58b586508b19e633a14aa` |
| Bloxchain BasicFactory | `0xd0b7fb73518a6f02a06213c909ecb9f410c48da8` |
| Bloxchain BasicAccount (plantilla) | `0xcd82b509a099b69e612ebc8c20bbe9f900b17402` |

---

## 4. Estructura del repo `Q-EPOCH`

```text
Q-EPOCH/
├─ README.md              ← lo primero que ve el juez (ver §6)
├─ AI_USAGE.md            ← atribución de IA (obligatorio)
├─ CLAUDE.md              ← reglas para el agente de IA (copiar de PLANTILLA_CLAUDE.md)
├─ LICENSE                ← MIT
├─ .gitignore             ← .env, node_modules, data/raw/
├─ .env.example           ← variables vacías (ver §5)
├─ pnpm-workspace.yaml
├─ docs/
│  ├─ specs/              ← maestro, ficha, reglas y prompts (regla de spec-driven)
│  ├─ ENSIP-draft-qready.md
│  └─ architecture.md
├─ packages/
│  └─ core/               ← @qepoch/core = SDK + RADAR
│     ├─ src/pq.ts        ← ML-DSA-65: keygen, sign, verify, doble firma
│     ├─ src/rotation.ts  ← Epoch Rotation Statement (P2)
│     ├─ src/score.ts     ← Readiness Score (P3)
│     ├─ src/ens.ts       ← leer/escribir Q-READY (P1)
│     ├─ src/gate.ts      ← Gate Policy (P4)
│     ├─ src/census/      ← catálogo x402, EVM, no-EVM, TLS
│     └─ test/            ← vitest
├─ apps/
│  ├─ web/                ← Next.js: panel, /api/scan (x402), /api/census
│  └─ mcp/                ← servidor MCP: check_readiness, scan_agent, get_census
├─ scripts/
│  ├─ census/             ← correr el censo completo → data/census-summary.json
│  ├─ hedera/             ← crear tópico HCS, registrar el libro, pagar el insumo
│  ├─ ens/                ← subnombres y registros pq.*
│  └─ bloxchain/          ← crear cuenta, roles, guard, demo permitido/rechazado
└─ data/
   ├─ census-summary.json ← se commitea (pequeño)
   └─ raw/                ← catalog.json, etc. (NO se commitea)
```

---

## 5. Variables de entorno (`.env.example`)

```bash
# --- Sepolia (ENS + Bloxchain) ---
SEPOLIA_RPC_URL=              # p. ej. https://ethereum-sepolia-rpc.publicnode.com
OWNER_PRIVATE_KEY=            # humano dueño (Omar), wallet NUEVA solo para la hackathon
GUARDIAN_PRIVATE_KEY=         # rol guardián de Q-EPOCH (aprueba)
ALICE_PRIVATE_KEY=            # agente demo "alice" (epoch 1)
BUYER_PRIVATE_KEY=            # agente comprador (GATE)
ENS_PARENT=qepoch.eth
BLOX_ACCOUNT_ADDRESS=         # se llena después de crear la BasicAccount

# --- Hedera ---
HEDERA_NETWORK=testnet
HEDERA_ACCOUNT_ID=            # 0.0.xxxxx (cuenta de RADAR)
HEDERA_PRIVATE_KEY=           # ECDSA (formato que da el portal)
HCS_TOPIC_ID=                 # se llena después de crear el tópico
X402_FACILITATOR_URL=https://api.testnet.blocky402.com
SCAN_PRICE=                   # precio por escaneo

# --- RADAR ---
RADAR_MLDSA_SEED=             # 32 bytes hex; firma los puntajes (pq.score)
```

**Reglas:**
- `.env` **nunca** va al repo.
- Ninguna llave de estas wallets se usa fuera de la hackathon.
- **Nunca** usar wallets personales con fondos reales.

---

## 6. Qué debe tener el README (lo revisan los jueces y los sponsors)
1. Una línea + el dato: *"The pipe is quantum-safe. The wallet isn't."*
2. Link al demo en vivo, al video y a los nombres ENS.
3. Cómo correrlo (`pnpm i`, `.env`, `pnpm census`, `pnpm dev`).
4. Arquitectura (el diagrama del maestro §7).
5. **Protocolo:** las 4 reglas P1–P4.
6. **Sponsors**, uno por sección: qué se usa, **links a las líneas de código**, transacciones en HashScan / Sepolia Etherscan / app de ENS.
7. **Modelo económico** (lo exige Hedera) + tabla de ingresos y costos de RADAR.
8. **What existed before vs. what we built** + librerías usadas.
9. Límites honestos: verificación off-chain, snapshot del censo, testnets.
10. Enlaces a `AI_USAGE.md` y `docs/specs/`.

---

## 7. Respuestas para la sección "Tech stack" del formulario

| Pregunta del formulario | Respuesta |
|---|---|
| Ethereum developer tools | viem, ENSjs (si aparecen: Hardhat/Foundry **no**, porque no escribimos contratos) |
| Blockchain networks | Ethereum Sepolia, Hedera, Base, Polygon, Arbitrum, Optimism (y las que ofrezca la lista y usemos) |
| Programming languages | TypeScript (y JavaScript) |
| Web frameworks | Next.js, React |
| Databases | Ninguna (o "None") |
| Design tools | Lo que use Ale (Figma u otro) |
| Otras tecnologías | @noble/post-quantum (ML-DSA-65), x402, Blocky402, Model Context Protocol, OpenSSL 3.5 (X25519MLKEM768), Vercel, Vitest |
| Uso de IA | Ver la plantilla de `AI_USAGE.md` en [01_REGLAS §4](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md) |

---

## 8. Riesgos técnicos conocidos

| Riesgo | Plan |
|---|---|
| Vercel no tenga OpenSSL 3.5 (el handshake PQ falla en la nube) | El censo pesado corre **local** y se sirve como JSON. En la nube, el escaneo individual hace el chequeo TLS si se puede; si no, muestra el último dato medido |
| RPC públicos con límite de llamadas | Llamadas en lotes (ya funciona) + reintentos. Para el demo, escanear 1 agente (son pocas llamadas) |
| Faucets lentos | Pedir ETH de Sepolia **ya** (Bloxchain necesita ~76,7 M de gas para crear la cuenta) |
| `@x402/hedera` vs. el SDK de Hiero | Usar la versión que pida x402 |
| Formato de los roles de Bloxchain | Seguir sus docs y ejemplos oficiales; no inventar nombres de roles |
