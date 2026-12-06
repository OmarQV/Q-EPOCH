# Q-EPOCH: la próxima llave para cada agente
**Ficha actualizada · Sábado 5 de diciembre de 2026 · ETHGlobal Agentic Markets**
> **Actualización 5 dic (noche):** el documento completo es [06_MAESTRO_Q-EPOCH.md](06_MAESTRO_Q-EPOCH.md). El censo se amplió a **todo el catálogo x402 y 15 redes**: 2.517 billeteras y 2.777 servidores. **91,4 %** de los servidores usa TLS PQ, **≥94,8 %** de las billeteras usa llaves clásicas, **46,8 %** tiene la llave pública visible y en EVM esas billeteras tienen el **69,3 %** del USDC. Calificación actual: **8,9/10**. Las cifras de abajo (solo Base, primeros 1.000 servicios) quedan como la primera medición.

*(Reemplaza a la propuesta EPOCH52 v1. Todo lo que dice "medido" lo corrimos hoy y se puede reproducir con los scripts de [evidencia_Q-EPOCH/](../../research/census-2026-12-05/RESULTS.md).)*

---

## 1. Ficha

| Campo | Contenido |
|---|---|
| **Nombre** | **Q-EPOCH** (ENS sugerido: `qepoch.eth`) |
| **Lema** | *"The pipe is quantum-safe. The wallet isn't."* |
| **En una oración** | Q-EPOCH **mide** cuán expuesta está la economía de agentes ante la transición post-cuántica, **migra** a cada agente a una nueva generación de llaves sin que pierda su nombre, su dinero ni sus pagos pendientes, y permite que los agentes **exijan** contrapartes preparadas antes de pagar. |
| **Problema** | Medimos 472 agentes que cobran por x402 en Base. El **92,9 %** de sus servidores ya usa cifrado post-cuántico, pero el **94,9 %** cobra en una cuenta ECDSA clásica, y en la mitad de ellas (**48,7 %**) la llave pública ya está expuesta. Ahí está el **62,6 %** del dinero. Los humanos recibirán una actualización de su billetera. Los agentes no tienen quién se la instale |
| **Objetivo** | Que los agentes lleguen a la transición **medidos, migrables y recuperables**: un censo público, una migración ordenada por agente y una regla de mercado que premie a los preparados |
| **Cómo se soluciona** | **RADAR** mide, **MIGRATE** migra (el motor es la Q-Wallet de Ale) y **GATE** hace que el mercado exija preparación. Detalle en §6 |
| **Usuarios** | Operadores de flotas de agentes, marketplaces y facilitadores x402, y agentes compradores que quieren contrapartes seguras |
| **Sponsors (máx. 3)** | **ENS** (llave PQ, epoch y puntaje publicados en el nombre del agente; propuesta de ENSIP) · **Hedera** (RADAR cobra escaneos a terceros, paga sus insumos y registra todo en HCS) · **Bloxchain** (el pago a un agente preparado se permite y a uno no preparado se rechaza, on-chain) |
| **Diferenciador** | **Alto.** Ya existen billeteras PQ para agentes **nuevos** (ver §5). Nadie **midió** a los agentes que ya existen, nadie los **migra** conservando su identidad y nadie convirtió la preparación en una **regla de mercado** |
| **Calificación** | **8,7 / 10** (antes 8,5; ver §9) |

---

## 2. ¿Q-EPOCH como nombre? Sí, y es mejor que EPOCH52

| A favor | Cuidado |
|---|---|
| Se entiende solo: **Q** = cuántico y **EPOCH** = generación de llaves (lo que sube en cada migración) | El guion complica ENS y GitHub: usar **`qepoch.eth`** como nombre principal y registrar también `q-epoch.eth` |
| Conserva la idea de Ale (EPOCH) y suma el contexto de esta semana | El prefijo "Q-" está muy usado (Q-Day, QRL), aunque eso ayuda a que se asocie rápido con el tema |
| No encontramos productos ni proyectos con ese nombre. `qepoch.eth`, `q-epoch.eth` y `epoch52.eth` no tienen dueño en el registro ENS de mainnet (consulta del 5 dic) | Confirmar en app.ens.domains justo antes de registrar |
| El "52" no le dice nada a un juez; "Q" sí | — |

**Recomendación:** el producto se llama **Q-EPOCH**, sus módulos son RADAR / MIGRATE / GATE, y la Q-Wallet de Ale es el motor de MIGRATE.

---

## 3. El dato wow: lo medimos hoy

| Medición sobre el catálogo público x402 Bazaar (1.000 recursos) | Resultado |
|---|---|
| Servidores de agentes que negocian TLS híbrido post-cuántico (`X25519MLKEM768`) | **92,9 %** (487 de 524) |
| Direcciones de cobro en Base que son cuentas ECDSA clásicas | **94,9 %** (448 de 472) |
| De esas, con llave pública **ya expuesta** (enviaron al menos una transacción) | **48,7 %** (218) |
| USDC que está en direcciones con llave expuesta | **US$ 38.954 de 62.253 (62,6 %)** |

**La frase del video:** *"We scanned 472 paid AI agents. 93% already encrypt their traffic against quantum computers. 95% still get paid into a classical wallet. Half of those keys are already public, and they hold 63% of the money."*

**Otras pruebas técnicas (también corridas hoy):**

| Prueba | Resultado |
|---|---|
| ML-DSA-65 con `@noble/post-quantum` 0.7.1 | Llave pública de 1.952 B, firma de 3.309 B, firma en ~32 ms, verificación en ~5 ms, mensaje alterado rechazado |
| Infraestructura que usan los agentes | Negocian TLS PQ: Cloudflare, Google, Coinbase API, x402.org, ENS app, HashScan, OpenAI y Anthropic API, mirror node de Hedera. No lo negocian: github.com y sepolia.infura.io |
| Hedera | El mirror node publica la llave Ed25519 de cada cuenta (`/api/v1/accounts/…`): en Hedera la llave pública es visible desde el día uno |
| ERC-8004 | El IdentityRegistry `0x8004A169…a432` está activo en Base (`name()` = "AgentIdentity"); sirve como segunda fuente de agentes para RADAR |

**Cómo comunicarlo con honestidad:** ningún algoritmo desplegado está roto hoy. Una llave expuesta no significa fondos en peligro **hoy**: significa que esa cuenta queda en la primera fila cuando llegue un computador cuántico capaz. Una llave sin usar (nonce 0) tampoco es "segura", porque se expone en el primer gasto.

---

## 4. Noticias de la semana (verificadas y ampliadas)

| Fecha | Hecho | Para nosotros |
|---|---|---|
| 30 nov | Anthropic publicó un ataque cuántico **teórico** contra la matemática de ML-KEM/ML-DSA. No es práctico con los parámetros estándar | Hace falta **agilidad**: el epoch debe poder cambiar de **algoritmo**, no solo de llave |
| 1–2 dic | La NSA pidió acelerar la migración y que **lo primero sea inventariar** las dependencias criptográficas | RADAR es justamente ese inventario, para agentes |
| 2 dic | Declaración conjunta de Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI y Oracle | Consenso de toda la industria |
| 3 dic | El CEO de Cloudflare dijo que hay que tratar RSA/ECC como afectados. ~US$748 M en liquidaciones. Coinbase declaró un "Code Red" interno | El mercado ya reacciona a la criptografía |
| 4 dic | **Vitalik:** la parte de protocolo está entendida (EIP-8141 Frames, más un frame dedicado a leanSPHINCS) y **falta la billetera**: una billetera leanSPHINCS estándar y verificada formalmente. Una firma costaría **100.000–300.000 de gas**; EIP-8288 podría bajarlo. Ambos EIP siguen en borrador | El hueco confirmado: la actualización llegará a las billeteras de humanos. **Nadie se la instala a los agentes** |
| Abr 2026 → hoy | **Hedera** todavía no tiene firmas post-cuánticas. Su hoja de ruta (según un resumen de terceros) prioriza TLS PQ, después firmas híbridas con FN-DSA, y la migración de llaves de usuario hacia **2027** | En Hedera la migración tiene que hacerse **en la capa de la aplicación** por ahora. Eso es lo que hace Q-EPOCH |
| Sep 2026 (abierto) | En el grupo de identidad de la x402 Foundation hay un issue que propone reconocer `ml-dsa-65` como algoritmo de firma de agentes (issue #28, 3 comentarios). **No hay estándar adoptado** | Q-EPOCH puede usar ese mismo identificador y llegar alineado con el estándar que viene |
| Mar 2026 | Google Quantum AI: ~6,9 M BTC y ~20,5 M ETH en direcciones con llave pública visible | Hay cifras para BTC y ETH, pero **ninguna para agentes** (la nuestra sería la primera) |
| 1 dic 2026 | Un blog cita que **73 %** del tráfico humano de Cloudflare ya es post-cuántico (no lo confirmamos en Cloudflare Radar) | Coincide con nuestro 92,9 % en servidores de agentes: el "tubo" ya está migrando |

---

## 5. Qué hicieron otros y qué no vieron

| Proyecto | Qué hace | Lo que no ve (nuestra oportunidad) |
|---|---|---|
| **Aegis Wallet** (ETHGlobal) | Billetera para agentes con llaves ML-DSA-65; comprime la verificación con una prueba Groth16 (≈76 % menos gas); 5 contratos en Sepolia | Solo sirve para agentes **nuevos**. Además, Groth16 **no es seguro ante computadores cuánticos**, así que la capa de compresión debilita la promesa. No mide ni migra agentes existentes |
| **Post Quantum Agent** (ETHGlobal Cannes 2026) | Marketplace de agentes con cuentas híbridas ECDSA + ML-DSA-44 (ERC-4337) | También es solo para agentes nuevos. Sin censo y sin migración |
| **PQSafe AgentPay** (GitHub, 1★) | Firma con ML-DSA-65 los "sobres de gasto" de AP2/ACP/x402 para cumplimiento | Firma los recibos, pero **el dinero sigue en la llave clásica** |
| **quantum-agent-payments** (GitHub, 0★) | Diseño: smart account 4337 que verifica ML-DSA vía ERC-1271 sin tocar x402 | Es solo diseño; no mide ni migra |
| **x402 wg-identity #28** | Propone `ml-dsa-65` como algoritmo para la identidad de agentes | Es una propuesta sin herramienta. Q-EPOCH sería una implementación de referencia |
| **Project Eleven** (Risq List), **Ellimist**, **Glassnode** | Miden la exposición de BTC/ETH por dirección o en total | Miden **monedas**, no **agentes**. No hay un "State of Agent Quantum Readiness" |
| **ENSIP-25 / 26** | Vinculan un nombre ENS a un registro de agente (ERC-8004) | No contemplan llaves post-cuánticas ni epochs. Aegis Wallet puso el hash de su llave PQ en ENS, pero solo para sus propios agentes y con un resolver propio: **no hay un esquema abierto para cualquier agente** |

**Conclusión:** el mercado está lleno de "billeteras PQ para agentes nuevos". Nadie hizo estas tres cosas:
1. **El censo:** cuántos agentes reales hay, cuántos están expuestos y cuánto dinero tienen.
2. **La migración de un agente que ya existe**, sin perder su nombre, sus pagos pendientes ni su reputación, y con la llave vieja rechazada.
3. **Preparación visible y exigible:** una insignia pública en ENS y una regla de pago que la exija. Es el equivalente al candado HTTPS, pero para agentes.

---

## 6. Cómo funciona (versión mejorada)

### RADAR · medir
- **Fuentes reales:** el catálogo x402 Bazaar (ya funciona), el registro ERC-8004 en Base y los agentes del propio hackathon.
- **Puntaje de 0 a 100 por agente:**

| Señal | Peso |
|---|---|
| Llave pública expuesta | Alto |
| Dinero en la llave expuesta | Alto |
| Endpoint con TLS PQ | Medio |
| Llave PQ publicada en ENS | Medio |
| Epoch > 1 o raíz de recuperación declarada | Bajo |

- **Salidas:**
  - un índice público, "State of Agent Quantum Readiness · Dic 2026";
  - el campo "escanea tu agente" (por ENS o por dirección);
  - un escaneo **pagado** en Hedera, con cada informe registrado en HCS.

### MIGRATE · migrar (motor: la Q-Wallet de Ale)
1. Cada pago lleva **doble firma**: la clásica y ML-DSA-65. Si falta una, se rechaza.
2. Llega una alerta **SIMULATED** → se bloquean los pagos nuevos → se concilian los pendientes.
3. El dueño autoriza la nueva generación → **el epoch sube** → la llave vieja queda rechazada.
4. El nombre ENS se mantiene y publica la llave nueva.
5. **Mejora: agilidad de algoritmo.** Cada epoch guarda `alg` (hoy `ml-dsa-65`; mañana `fn-dsa` para Hedera o `leansphincs` para Ethereum). Así respondemos al artículo de Anthropic del 30 nov.
6. **Mejora:** la dirección de cobro nueva **nunca ha gastado**, es decir, su llave no está expuesta.

### GATE · el mercado exige preparación
- Ejemplo de política del comprador: *"solo pago a agentes con puntaje ≥ 70, llave PQ publicada y epoch vigente"*.
- **Demo:** el pago a un agente preparado se permite y el pago a uno no preparado se rechaza, ambos on-chain con Bloxchain.

### Mejora clave para ENS: registros "Q-READY" (propuesta de ENSIP en el repo)

| Registro de texto | Ejemplo |
|---|---|
| `pq.alg` | `ml-dsa-65` (mismo identificador que la propuesta de x402) |
| `pq.pubkey` | hash de la llave + URI. La llave pesa 1.952 B, así que no se guarda entera |
| `pq.epoch` | `2` |
| `pq.score` | `86` (lo firma RADAR) |
| `agent-registration[…]` | vínculo con ERC-8004 según ENSIP-25 |

Es fácil de juzgar en vivo (el juez abre el nombre en app.ens.domains), no tiene datos fijos en el código y propone un estándar que hoy no existe.

### Trampas que evitamos (aprendidas de otros)
- **No envolver firmas PQ en SNARKs clásicos** (el error de Aegis).
- **No decir "quantum-proof".**
- **No inventar cifras:** cada número viene con su script.

---

## 7. Flujo de la demo (video de 3:30)
1. **0:00–0:20 · Gancho:** titulares de la semana. *"Humans will get a wallet update. Who updates the agents?"*
2. **0:20–1:10 · RADAR:** el censo en pantalla (93 % / 95 % / 49 % / 63 %). Escaneo en vivo de un agente real y de `alice.qepoch.eth`.
3. **1:10–2:20 · MIGRATE:** Alice recibe la alerta, se bloquea, concilia y rota al epoch 2. La llave vieja se rechaza, el ENS se actualiza en vivo y su puntaje sube.
4. **2:20–3:00 · GATE:** el comprador paga a Alice (permitido) e intenta pagar a un agente sin preparar (rechazado on-chain). Al final se ve el registro en HashScan / HCS.
5. **3:00–3:30 · Cierre:** *"Not quantum-proof. Quantum-ready: measured, migratable, recoverable."*

---

## 8. Alcance hasta la entrega

| Prioridad | Entregable |
|---|---|
| **P0** | RADAR: los dos scripts del censo pasan a ser el módulo y el índice se exporta en JSON con gráfico |
| **P0** | `qepoch.eth` + registros Q-READY en Sepolia |
| **P0** | MIGRATE mínimo: doble firma, rotación de epoch con `alg`, rechazo de la llave vieja y actualización real del ENS |
| **P0** | Escaneo pagado por un tercero en Hedera + registro en HCS |
| **P0** | Video y entrega |
| P1 | GATE con Bloxchain (si no sale, se presenta con 2 sponsors) |
| P1 | Censo del registro ERC-8004 (si no sale, basta con x402) |
| Fuera | Smart account PQ on-chain, escrow, TLS PQ propio |

**Reutilizable:** los laboratorios de firmas y TLS de Ale, su máquina de estados de migración y sus 32 pruebas como guía. Declararlos como base previa en el README y en `AI_USAGE.md`.

---

## 9. Calificación actualizada (1 a 10)

| Criterio | Peso | EPOCH52 v1 | **Q-EPOCH** | Por qué cambia |
|---|---|---|---|---|
| Originalidad | 20 % | 8,5 | **8,5** | Baja porque ya hay billeteras PQ para agentes; sube porque nadie hizo el censo ni la regla de mercado. Queda igual |
| Wow | 20 % | 9 | **9,5** | Ahora hay un dato propio y verificable (93 % vs. 95 % vs. 63 %) |
| Encaje con sponsors | 15 % | 8 | **8** | ENS gana con la propuesta de ENSIP; Bloxchain sigue en P1 |
| Técnica | 15 % | 8,5 | **8,5** | ML-DSA real, censo on-chain y TLS, epoch con agilidad de algoritmo |
| Practicidad e impacto | 10 % | 8,5 | **9** | Funciona hoy sobre agentes reales |
| Factibilidad | 10 % | 7 | **7,5** | El censo ya corre; queda menos por construir |
| Momento y equipo | 10 % | 10 | **10** | Es la semana más caliente del tema |
| **Total** | | **8,5** | **8,7** | |

---

## 10. Pitch (30 segundos)
> This week the NSA, Cloudflare, Coinbase and Vitalik all said the same thing: the post-quantum migration is here, and it lives in the wallet. Humans will get a wallet update. Agents won't. We scanned 472 paid AI agents: 93% already speak post-quantum TLS, yet 95% get paid into classical keys, and half of those keys are already public, holding 63% of the money. Q-EPOCH measures every agent, migrates it to its next key without losing its name or its payments, and lets agents refuse to pay counterparties that aren't ready. Not quantum-proof. Quantum-ready.

---

## 11. Fuentes
- Vitalik y las billeteras PQ (EIP-8141, leanSPHINCS, gas): [Crypto Briefing](https://cryptobriefing.com/ethereum-pqai-eip-8141-leansphincs-wallet/) · [TokenPost](https://www.tokenpost.com/news/technology/68015) · [CryptoTimes](https://www.cryptotimes.io/2026/12/04/vitalik-says-ethereums-post-quantum-wallet-shift-for-users-will-be-fairly-simple/)
- Hedera y la transición PQ: [Hedera blog](https://hedera.com/blog/post-quantum-cryptography-and-blockchain/) · [Resumen de la hoja de ruta (Autheo)](https://www.autheo.com/signals/hedera-post-quantum-cryptography-roadmap-april-2026)
- Cloudflare PQ: [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) · [Blog sobre el 73 % (sin confirmar)](https://fourweekmba.com/ai-cloudflare-73-of-human-traffic-is-post-quantum-still-safe/)
- Competidores: [Aegis Wallet](https://ethglobal.com/showcase/aegis-wallet-754mm) · [Post Quantum Agent](https://marketplace-sigma-gules.vercel.app) · [PQSafe](https://github.com/PQSafe/pqsafe) · [quantum-agent-payments](https://github.com/CodebyAnandi/quantum-agent-payments) · [x402 wg-identity #28](https://github.com/x402-foundation/wg-identity/issues/28)
- Crítica a Groth16 como capa PQ: [ethresear.ch](https://ethresear.ch/t/upgrade-any-ethereum-wallet-to-post-quantum-security-in-one-transaction-using-zk-proofs-with-a-hidden-public-key/24754)
- Medición de exposición en BTC/ETH: [Project Eleven](https://www.theblock.co/news/ecosystems/2026-05-06-project-eleven-warns-quantum-moment-all-at-once-q-day-early-2030-400274) · [Ellimist quantum exposure index](https://glama.ai/mcp/connectors/trade.ellimist/ellimist/tools/quantum_exposure_index) · [Blokz: agentes y "harvest now"](https://www.blokz.dev/articles/harvest-now-decrypt-later-the-quantum-threat-to-ai-agent-wallets)
- ENS y agentes: [ENSIP-25](https://docs.ens.domains/ensip/25) · [ERC-8004](https://ercs.ethereum.org/ERCS/erc-8004)
- Noticias del 30 nov al 3 dic (Anthropic, NSA, declaración conjunta, Cloudflare, Coinbase): ver §10 de la propuesta EPOCH52 v1
- Datos propios: [evidencia_Q-EPOCH/RESULTADOS_5dic2026.md](../../research/census-2026-12-05/RESULTS.md)
