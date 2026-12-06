# Sponsors paso a paso: qué preparar, en qué orden y con qué links
**Lo marcado con 👤 lo haces tú a mano** (login, captcha, firma o formulario). **Lo marcado con 🤖 lo hace Claude** con scripts en el repo, después de tu OK.

**Orden y dependencias:**
1. **§0 Wallets y faucets.** Es la base: hay que pedirlos **ya**, porque tardan.
2. **§1 Hedera** y **§2 ENS**, en paralelo. Son independientes.
3. **§3 Bloxchain.** Necesita ENS (para leer Q-READY) y la rotación de MIGRATE.
4. **§4 Vercel.** Al final, para la URL en vivo.

---

## 0. Wallets y faucets (empezar YA)

| Paso | Quién | Cómo |
|---|---|---|
| 0.1 | 👤 / 🤖 | **Wallets nuevas, solo para la hackathon.** Dos opciones: (a) 👤 creas un perfil nuevo en MetaMask ("Q-EPOCH") y exportas las llaves al `.env`; (b) 🤖 Claude genera 4 llaves de prueba (owner, guardian, alice, buyer) directamente en el `.env` local, sin mostrarlas. **Nunca uses tu wallet personal** |
| 0.2 | 👤 | **Sepolia ETH** para la wallet *owner* (después se reparte). Hacen falta **≥ 0,3 ETH en total**: crear la cuenta Bloxchain consume ~76,7 M de gas, más ENS y las demos. Faucets: [ETHGlobal Faucet](https://ethglobal.com/faucet) (ya tienes sesión) · [Google Cloud Web3 Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) · [Alchemy Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia) |
| 0.3 | 🤖 | Repartir Sepolia ETH desde *owner* a *guardian*, *alice* y *buyer* (montos chicos) |
| 0.4 | 👤 | **Cuenta de Hedera testnet** en el [Hedera Portal](https://portal.hedera.com/): crear cuenta → red **Testnet** → llave **ECDSA**. Copiar el *Account ID* (`0.0.x`) y la *private key* al `.env`. Trae HBAR de prueba; si hace falta más, usa el faucet del portal |
| 0.5 | 👤 | Ver los saldos en [Sepolia Etherscan](https://sepolia.etherscan.io) y [HashScan testnet](https://hashscan.io/testnet) |

---

## 1. Hedera · Most Profitable Agent

**Objetivo:** RADAR **se paga solo**. Cobra escaneos a **terceros**, paga un insumo y registra todo en HCS.

| Paso | Quién | Qué | Link |
|---|---|---|---|
| H1 | 👤 | Cuenta de testnet de RADAR (paso 0.4) | [portal.hedera.com](https://portal.hedera.com/) |
| H2 | 🤖 | Script `scripts/hedera/create-topic.ts`: crea el tópico HCS `qepoch-books` → `HCS_TOPIC_ID` | [HCS docs](https://docs.hedera.com/hedera/sdks-and-apis/sdks/consensus-service) |
| H3 | 🤖 | Revisar qué acepta Blocky402 en `hedera:testnet`: `GET https://api.testnet.blocky402.com/supported`. Hoy responde `hedera:testnet` con fee payer `0.0.7162784`; el activo exacto (HBAR o USDC de HTS) se ve en su página *Networks & Assets* | [Blocky402 quickstart](https://blocky402.com/docs/quickstart/) · [Testnet guide](https://blocky402.com/docs/) |
| H4 | 🤖 | `/api/scan` protegido con x402 v2 (`@x402/next`) usando el facilitador de Blocky402; `payTo` = cuenta de RADAR | [x402](https://x402.org) |
| H5 | 🤖 | Cliente de ejemplo para que **otros equipos** paguen: un comando `npx`/script con `@x402/fetch` + `@x402/hedera` (`createClientHederaSigner`) | Blocky402 → *Code Examples* |
| H6 | 🤖 | **Gasto en un insumo:** RADAR paga por un dato o por inferencia. Preferencia: el servicio x402 de **otro equipo** en Hedera (suma puntos y es real). Alternativa: un proveedor x402 en Hedera testnet que aparezca en el catálogo. Documentar en el README cuál fue | Discord de Hedera |
| H7 | 🤖 | Cada operación → mensaje HCS `{type: revenue/cost, amount, counterparty, reportHash, ts}`; el panel calcula el P&L leyendo el mirror node | [Mirror node REST](https://docs.hedera.com/hedera/sdks-and-apis/rest-api) |
| H8 | 👤 / Ale | **Conseguir ≥ 1 tercero que pague.** Mensaje en el Discord de ETHGlobal/Hedera: *"Free/cheap post-quantum readiness scan for your agent — pay 1 x402 call on Hedera testnet and get your Q-READY score"*. **Pagos desde nuestras propias wallets NO cuentan** (ni la de Ale) | [Discord Hedera](https://hedera.com/discord) |
| H9 | 🤖 | README: sección **"Economic model"** + tabla de ingresos y costos con links a HashScan | — |

**Extras que suman:**
- **Mainnet:** Blocky402 dice que su soporte de mainnet llega "pronto"; solo si sobra tiempo.
- Cobrar a agentes de otros equipos.
- El libro en HCS.
- Identidad ERC-8004 o HCS-14.
- Ser descubrible: ENS + MCP.

**Docs:** [Docs Hedera](https://docs.hedera.com/) · [Scaffold HBAR](https://docs.hedera.com/solutions/tools/scaffold-hbar) · [Hedera Agent Kit](https://github.com/hashgraph/hedera-agent-kit-js) · [Hedera Skills](https://github.com/hedera-dev/hedera-skills) · [HashScan](https://hashscan.io/testnet)

---

## 2. ENS · AI Agents + ENSv2 (Sepolia corre ENSv2)

**Objetivo:** el nombre ENS es la identidad que sobrevive a la migración y la **insignia Q-READY** que GATE lee antes de pagar.

| Paso | Quién | Qué | Link |
|---|---|---|---|
| E1 | 👤 | Revisar en [sepolia.app.ens.domains](https://sepolia.app.ens.domains) que `qepoch.eth` esté libre (alternativas: `q-epoch.eth`, `qready.eth`) | App ENS Sepolia |
| E2 | 🤖 / 👤 | **Cuota de registro:** en Sepolia se paga con **MockUSDC** (`0x240b0316df57887dbbe58b586508b19e633a14aa`, `mint(address,uint256)` libre; 100 USDC = `100000000`). Mint → `approve` al ETHRegistrar `0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3`. Lo puede hacer el script o la app | [Deployments](https://docs.ens.domains/learn/deployments) |
| E3 | 👤 / 🤖 | Registrar `qepoch.eth` con la wallet *owner* (en la app firmas tú; o script). **El registro y los registros de texto son pasos separados** | [ETH Registrar](https://docs.ens.domains/ensv2/eth-registrar) |
| E4 | 🤖 | Subnombres `alice.qepoch.eth`, `bob.qepoch.eth`, `radar.qepoch.eth` | [ENSv2 overview](https://docs.ens.domains/ensv2/overview) |
| E5 | 🤖 | **Roles EAC:** ser dueño del nombre **no** da permiso de escribir textos. Hay que dar `ROLE_SET_TEXT` en el resolver a la llave que escribe (guardián / rotación). Si no, el error es `EACUnauthorizedAccountRoles` | [Enhanced Access Control](https://docs.ens.domains/ensv2/enhanced-access-control/) |
| E6 | 🤖 | Escribir los registros `pq.*` con `@ensdomains/ensjs/wallet/v2` (`setRecords` agrupa varios) | [Tutorial app developers](https://docs.ens.domains/ensv2/tutorial-app-developers/) |
| E7 | 🤖 | Lecturas con viem (`getEnsText`, `getEnsAddress`) **sin fijar la dirección del Universal Resolver** en el código | — |
| E8 | 🤖 | ENSIP-25 (`agent-registration[…]`), ENSIP-26 (`agent-endpoint[mcp]`), ENSIP-28 (cuentas: EVM + Hedera) | [ENSIP-25](https://docs.ens.domains/ensip/25) · [ENSIP-26](https://docs.ens.domains/ensip/26) · [ENSIP-28](https://docs.ens.domains/ensip/28) |
| E9 | 🤖 | Panel: "escanea tu agente" resuelve **cualquier** nombre (Sepolia o mainnet). **Nada fijo en el código** | — |
| E10 | 👤 | Probar en la app de ENS que los textos cambian después de la rotación (es una escena del video) | — |

**Requisito duro:** link a un **demo en vivo** (el video solo no basta) y nombres que resuelvan.

**Docs:** [ENSv2](https://docs.ens.domains/ensv2/overview) · [ens-cli](https://github.com/ensdomains/ens-cli) · [ENSjs](https://github.com/ensdomains/ensjs) · [Building with AI](https://docs.ens.domains/building-with-ai/) · [Explorer Sepolia](https://sepolia.explorer.ens.domains)

---

## 3. ParticleCS · Bloxchain (Sepolia)

**Objetivo:** una cuenta gobernada donde **ninguna llave manda sola**, con una acción **permitida** y otra **rechazada on-chain**.

| Paso | Quién | Qué | Link |
|---|---|---|---|
| B1 | 🤖 | Verificar la **última versión** de `@bloxchain/sdk` / `@bloxchain/contracts` y el JSON de direcciones oficiales (hoy: 2.0.2 / 2.0.0, actualizado el 2 dic) | [Direcciones oficiales](https://github.com/PracticalParticle/Bloxchain-Protocol/blob/main/official-deployed-addresses.json) |
| B2 | 🤖 / 👤 | Crear la **BasicAccount** desde BasicFactory (`0xd0b7…8da8`) en **Sepolia**, por script (SDK: `resolveOfficialNetwork`, `getOfficialBasicMint`, `basicFactorySendGasLimit`) o desde [bloxchain.app](https://bloxchain.app). Gas ~76,7 M: tener saldo | [Developer docs](https://docs.bloxchain.app/developers) |
| B3 | 🤖 | Mapear nuestros roles a los de la cuenta **según sus docs** (no inventar nombres): dueño = Omar; quien pide = agente; quien aprueba = guardián Q-EPOCH (meta-tx) | Docs + ejemplos del repo |
| B4 | 🤖 | Guard: solo destinos Q-READY (lista permitida) | — |
| B5 | 🤖 | **Escena permitida:** pago a Alice por meta-tx. **Evita el time-lock de 1 a 90 días**, que tiene la aprobación directa | — |
| B6 | 🤖 | **Escena rechazada:** pago a un destino no Q-READY → el GuardController lo rechaza | — |
| B7 | 🤖 | **Escena extra:** tras la rotación se quita el rol de la llave vieja; un intento con ella → rechazado | — |
| B8 | 👤 | **[Builder Feedback Form](https://forms.gle/DKkTisEkeEeh7nay7)** con la URL del repo, y mencionarlo en el texto de la entrega | Formulario |
| B9 | 🤖 | README: links al explorer de las 3 transacciones | [Sepolia Etherscan](https://sepolia.etherscan.io) |

**No usar** los contratos de `examples/` (no están auditados).

**Docs:** [GitHub](https://github.com/PracticalParticle/Bloxchain-Protocol) · [@bloxchain/sdk](https://www.npmjs.com/package/@bloxchain/sdk) · [@bloxchain/contracts](https://www.npmjs.com/package/@bloxchain/contracts)

---

## 4. Vercel (demo en vivo)

| Paso | Quién | Qué |
|---|---|---|
| V1 | 👤 | Iniciar sesión en [vercel.com](https://vercel.com) con GitHub e importar `OmarQV/Q-EPOCH` (*root*: `apps/web`) |
| V2 | 👤 | Cargar las variables **públicas o de servidor** necesarias en Vercel → *Settings → Environment Variables*. **Solo las que la web usa; nunca la llave del owner** |
| V3 | 🤖 | Configurar el runtime de Node 24 y comprobar si el handshake PQ funciona en la nube (si no, se usa el dato medido) |
| V4 | 👤 | Probar en incógnito → poner la URL en ETHGlobal (campo demo) y en el README |

---

## 5. Tabla de "¿qué necesito de cada sponsor?"

| Necesito | Hedera | ENS | Bloxchain |
|---|---|---|---|
| Cuenta / wallet | Cuenta testnet (portal) | Wallet EVM + Sepolia ETH | Wallet EVM + Sepolia ETH (bastante) |
| Token de prueba | HBAR testnet | Sepolia ETH + MockUSDC | Sepolia ETH |
| Formulario extra | — | — | **Builder Feedback Form** |
| Prueba visible | HashScan + HCS | App ENS de Sepolia + demo en vivo | 3 transacciones en el explorer |
| Requisito que más se olvida | Ingreso de **terceros** | **Demo en vivo** sin datos fijos | **Última versión** del SDK |
