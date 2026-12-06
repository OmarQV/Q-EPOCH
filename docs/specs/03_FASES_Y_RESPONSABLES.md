# Fases de construcción: qué hace Omar, qué hace Ale y qué hace Claude
**Horario en hora de Bolivia (UTC−4).**
- Cierre: **domingo 6 dic, 13:00** (12:00 EST). Meta interna: **enviar a las 12:00**.
- Juzgamiento en vivo (si pasamos): **lunes 7 dic, 13:00**.

> **Regla de oro:** cada fase termina con **commits pequeños + push** (ver [01_REGLAS §2](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md)). Ninguna fase se cierra con un commit gigante.

---

## 0. Quién hace qué (resumen)

| Tipo de tarea | Omar | Ale | Claude (agente en el repo) |
|---|:-:|:-:|:-:|
| Crear cuentas y wallets, pedir faucets (tienen login/captcha) | ✅ | | |
| Firmar en la app de ENS o en Bloxchain si se usa la interfaz web | ✅ | | |
| Conectar GitHub en ETHGlobal, Vercel login, enviar formularios | ✅ | | |
| Buscar **terceros que paguen** un escaneo en Hedera (Discord) | ✅ | ✅ | |
| Logo, cover, estilo del panel, screenshots | | ✅ | ayuda |
| Escribir código, tests, scripts, README, `AI_USAGE.md`, ENSIP | revisa | revisa | ✅ |
| Ejecutar transacciones de testnet con las llaves del `.env` | autoriza | | ✅ (con tu OK) |
| Commits y push | ✅ (con tu cuenta) | ✅ (con la suya) | prepara el mensaje |
| Notas y feedback de cada sponsor (experiencia real) | ✅ | | borrador |
| Grabar y narrar el video (voz humana) | ✅ | | guion |
| Enviar la entrega final | ✅ | | checklist |

> Claude **no** pone llaves privadas en formularios web, **no** acepta términos por ti y **no** publica mensajes en Discord. Eso lo haces tú. Dentro del repo sí puede generar llaves **de prueba** para el `.env` local (nunca las muestra ni las commitea).

---

## F0 · Arranque (sáb 21:00 → 22:00)

| # | Tarea | Quién | Listo cuando |
|---|---|---|---|
| 0.1 | ETHGlobal → Project → **GitHub Repositories → Add GitHub Account** → elegir `OmarQV/Q-EPOCH` | Omar | El repo aparece en el formulario |
| 0.2 | Clonar el repo en `32. AGENTIC-MARKETS_ethglobal/Q-EPOCH` (la carpeta ya existe y está vacía) | Omar / Claude | `git status` funciona |
| 0.3 | `git config user.name` y `git config user.email` = los de tu GitHub | Omar | Los commits salen con tu avatar |
| 0.4 | **Pedir faucets YA** (tardan): Sepolia ETH (≥ 0,3 ETH en total) y la cuenta de Hedera testnet. Ver [04_SPONSORS §0](04_SPONSORS_PASO_A_PASO.md) | Omar | Saldos visibles |
| 0.5 | **Mensaje en Discord** ofreciendo escaneos Q-READY a otros equipos (sirve para Hedera: ingresos de terceros) | Omar / Ale | Al menos 1 equipo interesado |
| 0.6 | Primer commit: `.gitignore` (con `.env`), `.env.example`, `LICENSE`, README esqueleto | Claude → Omar commitea | Commit 1 |
| 0.7 | `docs/specs/`: copiar el maestro, la ficha, las reglas y este plan + `CLAUDE.md` + `AI_USAGE.md` | Claude | Commit 2 (solo docs) |
| 0.8 | Scaffold del monorepo (pnpm, TS, vitest) **en un commit aparte** | Claude | Commit 3 `chore: scaffold` |

---

## F1 · Núcleo del protocolo (22:00 → 00:00)

| # | Tarea | Quién | Prueba |
|---|---|---|---|
| 1.1 | `pq.ts`: ML-DSA-65 keygen/sign/verify + **doble firma** (ECDSA + ML-DSA) | Claude | Test: falta una firma → rechazo |
| 1.2 | `rotation.ts`: Epoch Rotation Statement firmado por la llave vieja **y** la nueva | Claude | Test: una sola firma → inválido |
| 1.3 | `score.ts`: fórmula pública 0–100 | Claude | Tests con casos conocidos |
| 1.4 | `census/`: los scripts del 5 dic reescritos como módulo + `scripts/census` → `data/census-summary.json` | Claude | Reproduce ≈ las cifras del maestro |
| 1.5 | Revisión humana del protocolo (nombres de campos, fórmula) | Omar / Ale | Comentarios aplicados |

Commits esperados: unos 5–8 (uno por archivo o test).

---

## F2 · ENS en Sepolia (00:00 → 01:30)

| # | Tarea | Quién |
|---|---|---|
| 2.1 | Registrar `qepoch.eth` en **sepolia.app.ens.domains** (necesita Sepolia ETH + MockUSDC, ver 04 §2) | Omar (en la app) o Claude (por script, con tu OK) |
| 2.2 | Subnombres `alice`, `bob`, `radar` | Claude (script) / Omar (app) |
| 2.3 | Dar el rol de escritura de textos (EAC `ROLE_SET_TEXT`) a la llave del guardián | Claude (script) |
| 2.4 | `ens.ts`: leer y escribir `pq.*`, ENSIP-25/26/28 | Claude |
| 2.5 | `docs/ENSIP-draft-qready.md` | Claude → Omar revisa |

**Prueba:** `alice.qepoch.eth` muestra `pq.alg = ml-dsa-65` en la app de ENS de Sepolia.

---

## F3 · Hedera: RADAR cobra, paga y lleva su libro (01:30 → 03:00)

| # | Tarea | Quién |
|---|---|---|
| 3.1 | Cuenta de testnet de RADAR (portal) → `HEDERA_ACCOUNT_ID` y la llave en `.env` | Omar |
| 3.2 | Crear el tópico HCS `qepoch-books` | Claude (script) |
| 3.3 | `/api/scan` con cobro x402 (`@x402/next` + Blocky402, `hedera:testnet`) | Claude |
| 3.4 | Al cobrar: escanear → **pagar el insumo** → escribir en HCS `{ingreso, costo, margen, hash del informe}` | Claude |
| 3.5 | **Conseguir ≥1 pago de un tercero real** (otro equipo) | Omar / Ale |
| 3.6 | Tabla de P&L en el panel, leída del mirror node | Claude |

**Prueba:** en HashScan se ve 1 ingreso de un tercero + 1 gasto + los mensajes HCS.

---

## F4 · MIGRATE de punta a punta (03:00 → 04:30)

| # | Tarea | Quién |
|---|---|---|
| 4.1 | Alerta **SIMULATED** → pausa → conciliación de pendientes | Claude |
| 4.2 | Rotación: llaves nuevas → Rotation Statement → fondos a una dirección nueva (nunca gastó) → actualización de ENS (`pq.epoch = 2`) | Claude |
| 4.3 | Medir **TTR** (time-to-rotate) | Claude |
| 4.4 | Probarlo 3 veces seguidas sin fallar | Omar |

---

## F5 · Bloxchain: GATE on-chain (04:30 → 06:30)

| # | Tarea | Quién |
|---|---|---|
| 5.1 | **Volver a verificar** la versión del SDK y las direcciones oficiales | Claude |
| 5.2 | Crear la BasicAccount en Sepolia (BasicFactory) | Claude (script) / Omar (bloxchain.app) |
| 5.3 | Roles: agente pide, guardián aprueba por meta-tx, Omar es dueño. Guard: solo destinos Q-READY | Claude |
| 5.4 | 3 escenas on-chain: pago a Alice **permitido** · pago a un agente no preparado **rechazado** · llave vieja **rechazada** | Claude |
| 5.5 | **Formulario de feedback de Bloxchain** | Omar |

**Si a las 06:30 no está, se corta Bloxchain** y seguimos con 2 sponsors (ver el orden de recorte abajo).

---

## F6 · Panel web + MCP + deploy (06:30 → 08:30)

| # | Tarea | Quién |
|---|---|---|
| 6.1 | Panel: índice (4 números grandes + tabla por red), "escanea tu agente", insignia Q-READY, P&L de RADAR | Claude + estilo de Ale |
| 6.2 | Servidor MCP (3 herramientas) | Claude |
| 6.3 | Deploy en Vercel (Omar inicia sesión; Claude configura) | Omar / Claude |
| 6.4 | Probar la URL **en incógnito** y desde el celular | Omar |
| 6.5 | Poner la URL de Vercel en el campo "demo link" de ETHGlobal | Omar |

---

## F7 · Video, formulario y entrega (08:30 → 12:00)

| # | Tarea | Quién |
|---|---|---|
| 7.1 | Grabar la pantalla (≥720p, **sin celular**), narrar en inglés con **tu voz**, sin música, 3:30–3:50 | Omar |
| 7.2 | Logo 512×512, cover 16:9, ≥3 screenshots | Ale |
| 7.3 | Tech stack + uso de IA en el formulario | Omar (con 02_STACK §7) |
| 7.4 | Sponsors: explicación + **permalink** + nota 1–10 + feedback (min 30) | Omar |
| 7.5 | README final, `AI_USAGE.md` final y checklist de [01_REGLAS §10](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md) | Claude → Omar revisa |
| 7.6 | Marcar las 6 casillas de "Final", *Rerun checks* y **Submit project** | Omar |
| 7.7 | Después del envío: **no tocar el demo**; mantener Vercel arriba hasta el 10 dic | Todos |

---

## Orden de recorte si falta tiempo
1. CBOM / extras de visión.
2. Servidor MCP.
3. Censo de ERC-8004 y de Arc.
4. Bloxchain (se presenta con Hedera + ENS).

**Nunca se recortan:** censo + puntaje, ENS en vivo, MIGRATE con doble firma, Hedera con un tercero, video y entrega.

## Control de avance (marcar al terminar)
- [ ] F0 · [ ] F1 · [ ] F2 · [ ] F3 · [ ] F4 · [ ] F5 · [ ] F6 · [ ] F7
