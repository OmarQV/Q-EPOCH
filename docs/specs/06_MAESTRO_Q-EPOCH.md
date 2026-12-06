# Q-EPOCH · Documento maestro del proyecto
**ETHGlobal Agentic Markets 2026 · versión 1.0 · sábado 5 de diciembre de 2026**

> Este archivo es la referencia única del proyecto: qué es, qué se construye, cómo se presenta y qué pide cada sponsor.
> - Ficha corta: [05_FICHA_Q-EPOCH.md](05_FICHA_Q-EPOCH.md).
> - Datos y scripts reproducibles: [evidencia_Q-EPOCH/](../../research/census-2026-12-05/RESULTS.md).
> - Reglas de entrega: [01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md).

---

## Índice
1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Qué es Q-EPOCH: protocolo, no app](#2-qué-es-q-epoch-protocolo-no-app)
3. [Por qué ahora: la semana y lo que medimos](#3-por-qué-ahora-la-semana-y-lo-que-medimos)
4. [Problema, objetivo y usuarios](#4-problema-objetivo-y-usuarios)
5. [Cómo funciona: los 3 módulos y la insignia Q-READY](#5-cómo-funciona-los-3-módulos-y-la-insignia-q-ready)
6. [Qué construimos exactamente (piezas entregables)](#6-qué-construimos-exactamente)
7. [Arquitectura y redes](#7-arquitectura-y-redes)
8. [Plan por sponsor](#8-plan-por-sponsor)
9. [Competencia: qué hicieron otros y qué no vieron](#9-competencia-qué-hicieron-otros-y-qué-no-vieron)
10. [Modelo de negocio](#10-modelo-de-negocio)
11. [Visión a futuro: lo que sube el puntaje](#11-visión-a-futuro-lo-que-sube-el-puntaje)
12. [Cómo evalúan y qué hicieron los ganadores en su pitch](#12-cómo-evalúan-y-qué-hicieron-los-ganadores-en-su-pitch)
13. [Guion del video y pitch](#13-guion-del-video-y-pitch)
14. [Plan de construcción por fases](#14-plan-de-construcción-por-fases)
15. [Riesgos y cómo comunicar con honestidad](#15-riesgos-y-cómo-comunicar-con-honestidad)
16. [Calificación](#16-calificación)
17. [Fuentes y documentación](#17-fuentes-y-documentación)

---

## 1. Resumen ejecutivo

| Campo | Contenido |
|---|---|
| **Nombre** | **Q-EPOCH** |
| **Qué es** | Un **protocolo abierto de preparación post-cuántica para agentes de IA**, con implementación de referencia (SDK, API pagada, servidor MCP y panel web) |
| **Lema** | *"The pipe is quantum-safe. The wallet isn't."* |
| **Frase de apertura** | *"Humans will get a wallet update. Who updates the agents?"* |
| **En una oración** | Q-EPOCH **mide** cuán expuesto está cada agente ante la transición post-cuántica, lo **migra** a una nueva generación de llaves (sin que pierda su nombre, su dinero ni sus pagos pendientes) y deja que los agentes **exijan** contrapartes preparadas antes de pagar |
| **El dato** | Medimos **2.517 billeteras de cobro** de agentes x402 en 15 redes y **2.777 servidores**. El **91,4 %** de los servidores ya cifra su tráfico de forma post-cuántica, pero **al menos el 94,8 %** de los agentes cobra con llaves clásicas (el resto son contratos que no revisamos). En el **46,8 %** de las billeteras la llave pública ya es visible, y en las redes EVM esas billeteras concentran el **69,3 %** del dinero |
| **Sponsors** | **Hedera** (Most Profitable Agent) · **ENS** (AI Agents + ENSv2) · **ParticleCS / Bloxchain** (Governed Agentic App) |
| **Track** | Classic (repo nuevo). Los laboratorios previos de Ale se declaran como base |
| **Calificación** | **8,9 / 10** (ver §16) |

---

## 2. Qué es Q-EPOCH: protocolo, no app

**Q-EPOCH es un protocolo**: un conjunto de reglas abiertas que cualquier agente, billetera o marketplace puede adoptar. Para demostrar que funciona, construimos su **implementación de referencia**.

### 2.1 Las 4 reglas del protocolo

| # | Regla del protocolo | Qué define | Analogía |
|---|---|---|---|
| **P1** | **Q-READY Record** | Cómo un agente publica en su nombre ENS su algoritmo PQ, su llave, su epoch y su puntaje | El candado HTTPS del navegador |
| **P2** | **Epoch Rotation Statement** | El mensaje con el que un agente pasa de una generación de llaves a la siguiente. Lo firman **la llave vieja y la nueva**, así nadie puede "secuestrar" la migración | El traspaso notarial de una propiedad |
| **P3** | **Readiness Score** | La fórmula pública de 0 a 100 con la que se mide la exposición. Cualquiera puede recalcularla | Una calificación crediticia, pero abierta |
| **P4** | **Gate Policy** | La regla que un agente comprador pone en su cuenta: *"solo pago a agentes Q-READY con puntaje ≥ X"* | "Solo acepto tarjetas con chip" |

### 2.2 Qué entregamos (la implementación de referencia)

| Pieza | Para quién | Formato |
|---|---|---|
| **`@qepoch/sdk`** | Desarrolladores de agentes | Librería TypeScript: doble firma, rotación de epoch, lectura y escritura de Q-READY y chequeo de Gate |
| **RADAR API** | Cualquier agente o equipo | API HTTP con cobro por escaneo (x402 / HBAR en Hedera) |
| **Servidor MCP `qepoch`** | Agentes de IA (Claude, GPT, etc.) | Herramientas `check_readiness`, `scan_agent` y `get_census`. Un agente pregunta *"¿este proveedor es Q-READY?"* antes de pagar |
| **Panel web** (Vercel) | Jueces, prensa, operadores | El índice público "State of Agent Quantum Readiness", el campo "escanea tu agente" y la vista de la insignia |
| **Contratos y registros on-chain** | Verificación | Nombres ENS con registros Q-READY (Sepolia), cuenta gobernada Bloxchain (Sepolia) y tópico HCS + cuenta en Hedera |
| **Propuesta de estándar** | El ecosistema | Borrador de ENSIP "Q-READY records" en el repo |

**No es una extensión de navegador ni una app móvil.** Es infraestructura: un SDK, una API con MCP y un panel para verla funcionar.

### 2.3 "No te dice que migres: te migra"
La idea de Ale es que no basta con **proponer** la migración: Q-EPOCH la **ejecuta**. Para un agente que ya existe, el SDK hace todo el proceso:
1. genera las llaves nuevas;
2. firma la declaración de rotación;
3. mueve los fondos a una dirección **que nunca ha gastado**, gobernada por una cuenta Bloxchain;
4. actualiza el ENS;
5. revoca la llave vieja **on-chain**.

### 2.4 ¿Qué son RADAR, MIGRATE y GATE?
Son los **tres módulos de Q-EPOCH**, uno por verbo:
- **RADAR** mide (reglas P3 y P1);
- **MIGRATE** migra (P2, con la Q-Wallet de Ale como motor);
- **GATE** exige (P4).

### 2.5 ¿Qué es la "insignia" Q-READY?
Es como el check azul de verificado de Instagram, con dos diferencias: **no la da una empresa a su criterio** y **cualquiera puede comprobarla**.

- **Dónde vive:** en los registros del nombre ENS del agente, por ejemplo `alice.qepoch.eth`.
- **Qué dice:** *"este agente tiene una llave ML-DSA-65 publicada, está en el epoch 2 y su puntaje es 86, firmado por RADAR el 5 de diciembre"*.
- **Cómo se ve:** en el panel como un sello `Q-READY ✓ · epoch 2 · ML-DSA-65 · 86/100`. También hay un SVG que el agente puede poner en su web o README.
- **Para qué sirve:** otros agentes la leen **automáticamente** antes de pagar (GATE). Igual que el candado HTTPS, al principio informa y después se vuelve un requisito.

---

## 3. Por qué ahora: la semana y lo que medimos

### 3.1 Lo que pasó esta semana (verificado)

| Fecha | Hecho | Qué significa para Q-EPOCH |
|---|---|---|
| 30 nov | Anthropic publicó un ataque cuántico **teórico** contra la matemática de ML-KEM / ML-DSA. No es práctico y nadie lo ha replicado | Ni los algoritmos nuevos son eternos: el epoch debe poder cambiar de **algoritmo**, no solo de llave |
| 1–2 dic | La **NSA** pidió acelerar la migración. El primer paso que pide es **inventariar** las dependencias criptográficas; también exigir CNSA 2.0 | RADAR **es** el inventario para agentes |
| 2 dic | Declaración conjunta de **Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI y Oracle** | Toda la industria está alineada |
| 3 dic | Matthew Prince (Cloudflare): tratar RSA/ECC como afectados (luego borró mensajes). ~US$748 M en liquidaciones. **Coinbase** declaró un "Code Red" | El mercado reacciona a la criptografía |
| 3 dic | Según el NYT (sin confirmar), la NSA pidió a las empresas de IA restringir su investigación criptográfica | La IA acelera el descubrimiento de ataques |
| 4 dic | **Vitalik:** la parte de protocolo está entendida (EIP-8141 Frames + leanSPHINCS) y **falta la billetera**. Una firma costaría 100.000–300.000 gas; EIP-8288 podría bajarlo. Ambos EIP siguen en borrador | El hueco exacto: a los humanos les llegará la actualización; **a los agentes no se la instala nadie** |
| 2026 | **Hedera** todavía no tiene firmas PQ. Su hoja de ruta (según terceros) apunta a FN-DSA y a migrar las llaves de usuario hacia 2027 | En Hedera la migración tiene que hacerse en la aplicación. Eso hace Q-EPOCH |
| Sep 2026 (abierto) | En la x402 Foundation hay una propuesta para aceptar `ml-dsa-65` como algoritmo de identidad de agentes (issue #28). No hay estándar adoptado | Q-EPOCH usa ese mismo identificador y puede ser su implementación de referencia |

### 3.2 Lo que rescatamos del video de Platzi (Freddy Vega, 4 dic)

| Dato o idea del video | Cómo lo usamos |
|---|---|
| Cloudflare pasó del **46 %** (oct 2025) al **71,2 %** (oct 2026) de solicitudes con cifrado PQ, y el **97,9 %** de sus sitios lo ofrece. Los servidores propios **casi nunca** lo activan | Coincide con nuestra medición: el **91,4 %** de los servidores de agentes ya es PQ porque detrás hay un CDN. Lo que **no** migra solo son las **llaves** y los servidores propios |
| PwC (Digital Trust Insights 2027): **21 %** de las empresas está implementando PQ y **50 %** ni empezó | Hay mercado: la mitad no sabe por dónde empezar. RADAR es el primer paso |
| Los pasos que recomienda: 1) activar el intercambio híbrido, 2) **inventario**, 3) exigir CNSA 2.0 en las compras, 4) gestionar el legado | Es la estructura de Q-EPOCH: medir → migrar → exigir |
| "Harvest now, decrypt later": los atacantes ya graban tráfico cifrado para descifrarlo en el futuro | En pagos, la llave pública expuesta queda guardada **para siempre** en la cadena. Es el mismo problema |
| Hoy el máximo es de **~96 qubits lógicos**; romper ECC necesita miles. *"No vale la pena caer en pánico"* | Nuestro tono: **preparación, no pánico**. "Not quantum-proof. Quantum-ready" |
| Fechas oficiales: compras del gobierno de EE. UU. con PQ desde el **1 ene 2027**; equipos viejos retirados al **31 dic 2030**; migración completa en **2031**; RSA/ECC prohibidos después de **2035** | Calendario para la diapositiva de contexto y para el modelo de negocio (cumplimiento) |

### 3.3 Lo que medimos nosotros (sábado 5 dic, reproducible)

**Fuente:** el catálogo público x402 Bazaar de Coinbase CDP, con **más de 20.200 servicios de agentes pagados** en más de 40 redes. Leímos cada red on-chain con RPC públicos y probamos cada servidor con TLS `X25519MLKEM768` (Node 24 + OpenSSL 3.5).

| Medición | Resultado |
|---|---|
| Servidores HTTPS de agentes | **2.777** |
| … que negocian TLS híbrido post-cuántico | **91,4 %** (2.402 de 2.627 alcanzables) |
| Billeteras de cobro EVM únicas (11 redes medidas) | **2.138** |
| … que son cuentas ECDSA clásicas (EOA) | **95,6 %** (2.007) |
| … con la llave pública **ya expuesta** (enviaron al menos 1 transacción) | **39,8 %** (798) |
| USDC en las billeteras EVM | US$ 104.031 |
| … en billeteras con la llave expuesta | **US$ 72.077 (69,3 %)** |
| Billeteras en Solana (354), Algorand (16), Stellar (8) y Hedera (1) | **379**. En estas redes la dirección **es** la llave pública Ed25519 (en Hedera, el mirror node la muestra), así que están **100 % expuestas por diseño** |
| **Total con la llave pública visible hoy** | **1.177 de 2.517 (46,8 %)** |

**Por red (EVM):**

| Red | Billeteras | Expuestas / EOA | USDC expuesto / total |
|---|---|---|---|
| Base | 1.683 | 737 / 1.607 (45,9 %) | US$ 63.153 / 94.904 (66,5 %) |
| Polygon | 169 | 26 / 165 | US$ 5.083 / 5.098 |
| Arbitrum | 139 | 20 / 133 | US$ 3.692 / 3.867 |
| Avalanche, Monad, World Chain, BSC, Sei, Optimism, Ethereum, Celo | 108 | 15 / 102 | US$ 149 / 163 |
| Arc (Circle) | 39 | no medido: el RPC público no respondió | — |

**Frase para el video:** *"We scanned 2,500 paid AI agents across 15 networks. 91% already encrypt their traffic against quantum computers. 95% still get paid with classical keys. Almost half have already published their public key, and on EVM chains those wallets hold 69% of the money."*

**Otras pruebas técnicas corridas:**
- **ML-DSA-65** (`@noble/post-quantum`): llave de 1.952 B, firma de 3.309 B, firma en ~32 ms y verificación en ~5 ms; un mensaje alterado se rechaza.
- **TLS PQ:** Cloudflare, Google, la API de Coinbase, x402.org, la app de ENS, HashScan, las API de OpenAI y Anthropic y el mirror node de Hedera usan TLS PQ. github.com y sepolia.infura.io **no**.
- **ERC-8004:** el registro `0x8004A169…a432` está activo en Base (`name()` = AgentIdentity).

---

## 4. Problema, objetivo y usuarios

### Problema
1. **La migración post-cuántica está pensada para humanos.** Vitalik lo dijo el 4 de diciembre: el usuario solo tendrá que actualizar su billetera. **Un agente no actualiza nada**: su llave la generó un script y nadie la va a rotar.
2. **Los agentes exponen su llave pública en su primer pago** y la usan miles de veces. En Solana, Stellar, Algorand y Hedera está expuesta desde el día uno.
3. **Nadie sabe cuántos agentes están expuestos ni cuánto dinero tienen.** Hay cifras para BTC y ETH (Project Eleven, Google), pero **ninguna para agentes**.
4. **Migrar no es cambiar una llave.** Hay que conservar el nombre, la reputación y los pagos pendientes, no pagar dos veces y rechazar la llave vieja.
5. **Un agente no puede saber si su contraparte está preparada.** No existe una señal pública ni una regla para exigirla.

### Objetivo
Que la economía de agentes llegue a la transición **medida, migrable y recuperable**:
- un **censo público** que se actualiza;
- una **migración ejecutable** por agente;
- una **regla de mercado** que premia a los preparados.

### Usuarios

| Usuario | Qué necesita | Qué le da Q-EPOCH |
|---|---|---|
| Operadores de flotas de agentes | Saber qué agentes están expuestos y migrarlos sin parar el negocio | RADAR + MIGRATE por lote |
| Marketplaces y facilitadores x402 (CDP, PayAI, Blocky402) | Ofrecer "solo proveedores preparados" | API de verificación + filtro Q-READY |
| Agentes compradores | No pagarle a una contraparte débil | Servidor MCP + Gate Policy |
| Empresas con requisitos de cumplimiento (CNSA 2.0) | Un inventario criptográfico de sus agentes | Informe RADAR / CBOM (ver §11) |
| Investigadores y prensa | Datos del estado real | Índice público |

---

## 5. Cómo funciona: los 3 módulos y la insignia Q-READY

### 5.1 RADAR · medir
**Fuentes:**
- el catálogo x402 Bazaar (ya funciona);
- el registro ERC-8004 en Base;
- los agentes del propio hackathon;
- cualquier nombre ENS o dirección que escriba el usuario.

**Señales del puntaje (regla P3):**

| Señal | Cómo se mide | Puntos (de 100) |
|---|---|---|
| Llave de cobro expuesta | EVM: nonce > 0. Solana/Stellar/Algorand: siempre. Hedera: mirror node | −35 si está expuesta |
| Dinero en la llave expuesta | Saldo USDC/HBAR | −0 a −20, según el monto |
| TLS PQ en su servidor | Handshake `X25519MLKEM768` | +10 |
| Llave PQ publicada (Q-READY) | Registro ENS `pq.alg` + `pq.pubkey` verificable | +30 |
| Epoch vigente y rotación probada | `pq.epoch` ≥ 2 y Rotation Statement válido | +15 |
| Política Gate activa | La cuenta del agente exige Q-READY a sus contrapartes | +10 |

**Salidas:**
- puntaje + informe JSON firmado por RADAR;
- registro en HCS (Hedera);
- actualización de `pq.score` en ENS (si el agente lo autoriza);
- índice público.

### 5.2 MIGRATE · migrar (motor: la Q-Wallet de Ale)
1. **Doble firma:** cada orden de pago lleva firma clásica (ECDSA/Ed25519) **y** ML-DSA-65. Si falta una, se rechaza.
2. **Alerta SIMULATED:** se bloquean los pagos nuevos y se concilian los pendientes (nada se paga dos veces).
3. **Rotation Statement (P2):** `{agent, epoch_old, epoch_new, alg, pubkey_hash_new, payout_new, timestamp}`, firmado por la llave vieja **y** la nueva.
4. **Ejecución:**
   - los fondos van a una dirección nueva **que nunca ha gastado**, dentro de la cuenta gobernada Bloxchain;
   - se actualiza el ENS (`pq.*` y la dirección);
   - la llave vieja se **revoca on-chain**: su rol se elimina de la cuenta Bloxchain.
5. **Agilidad de algoritmo:** `alg` puede ser `ml-dsa-65` hoy, `fn-dsa` para Hedera o `leansphincs` para Ethereum mañana.
6. **Métrica TTR (time-to-rotate):** cuántos segundos tardó la migración completa. Se muestra en el video.

### 5.3 GATE · exigir
- **La política vive en la cuenta gobernada Bloxchain del comprador.** La lista de destinos permitidos solo incluye agentes Q-READY. Q-EPOCH propone a quién agregar, y el cambio pasa por los roles de la cuenta.
- **Demo:**
  - pago a `alice.qepoch.eth` (Q-READY) → **permitido on-chain**;
  - pago a un agente no preparado → **rechazado on-chain**;
  - intento firmado con la **llave vieja** de Alice → **rechazado on-chain**.
- **Efecto de mercado:** estar preparado da acceso a más compradores. La seguridad se vuelve una ventaja comercial.

### 5.4 Q-READY Record (regla P1): el esquema en ENS

| Registro de texto | Ejemplo | Nota |
|---|---|---|
| `pq.alg` | `ml-dsa-65` | Mismo identificador que la propuesta de x402 |
| `pq.pubkey` | `0x…` (keccak256 de la llave) | La llave pesa 1.952 B, así que en ENS va solo el hash |
| `pq.pubkey.uri` | `https://…/alice/epoch2.pub` o un CID de IPFS | La llave completa se verifica contra el hash |
| `pq.epoch` | `2` | Sube en cada rotación |
| `pq.rotation` | URI del último Rotation Statement | Historial auditable |
| `pq.score` | `86;radar.qepoch.eth;2026-12-05;0xsig` | Puntaje firmado por RADAR |
| `agent-registration[…]` | (ENSIP-25) | Vínculo con ERC-8004 |
| `agent-endpoint[mcp]` | (ENSIP-26) | Dónde se le habla al agente |

---

## 6. Qué construimos exactamente

| # | Entregable | Prioridad | Prueba visible para el juez |
|---|---|---|---|
| 1 | **RADAR CLI + API**: censo multired, puntaje y TLS (los scripts de `evidencia_Q-EPOCH/` convertidos en módulo) | **P0** | Índice JSON + gráfico en el panel |
| 2 | **Panel web** en Vercel: índice, "escanea tu agente" e insignia | **P0** | URL en vivo (requisito de ENS) |
| 3 | **`qepoch.eth` en Sepolia** + subnombres `alice`, `bob`, `radar` con registros Q-READY | **P0** | Se abre en app.ens.domains |
| 4 | **SDK MIGRATE**: doble firma, Rotation Statement, actualización ENS y TTR | **P0** | La migración de Alice en vivo |
| 5 | **Cuenta y tópico HCS en Hedera**: cobra escaneos a terceros, paga un insumo y registra ingresos y costos | **P0** | Transacciones en HashScan |
| 6 | **Cuenta gobernada Bloxchain** (Sepolia): Gate permitido / rechazado + revocación de la llave vieja | **P0** para el sponsor | Transacciones en el explorer de Sepolia |
| 7 | **Servidor MCP** `qepoch` (3 herramientas) | P1 | Claude o otro agente pregunta "¿es Q-READY?" |
| 8 | **Borrador ENSIP "Q-READY records"** en el repo | P1 | `docs/ENSIP-draft-qready.md` |
| 9 | **CBOM** (inventario criptográfico CycloneDX) por agente | P2 | Botón "descargar CBOM" |
| 10 | Censo del registro ERC-8004 y de la red Arc | P2 | Más filas en el índice |

---

## 7. Arquitectura y redes

```text
                ┌───────────────────────── Q-EPOCH ─────────────────────────┐
   Datos        │  RADAR (censo, puntaje, TLS)   MIGRATE (SDK)   GATE (política)  │
   x402 Bazaar ─┤        │                          │                │         │
   ERC-8004    ─┤        ▼                          ▼                ▼         │
   RPC 15 redes │  API + MCP + panel (Vercel)   Rotation Statement   Allowlist  │
                └────────┬──────────────────────────┬────────────────┬─────────┘
                         │                          │                │
        HEDERA (testnet o mainnet)          ENS (Sepolia)      BLOXCHAIN (Sepolia)
        · cuenta de RADAR                   · qepoch.eth       · BasicAccount del comprador
        · cobra escaneos (x402/HBAR)        · alice / bob      · roles: agente pide,
        · paga su insumo (dato x402)        · registros pq.*     guardián Q-EPOCH aprueba,
        · tópico HCS = libro de             · ENSIP-25/26        humano es dueño
          ingresos, costos e informes                         · guard: solo destinos Q-READY
```

**Por qué estas redes:**
- **Sepolia** es la única red donde ENS y Bloxchain coinciden. Ahí vive todo lo de identidad y gobierno.
- **Hedera** es la red de negocio: cobros, gastos y libro HCS. Bloxchain no soporta Hedera; ya está verificado.
- **¿Base, Arbitrum, Arc?** RADAR **lee** todas esas redes (son datos), pero no desplegamos nada en ellas. **Arc no es sponsor de este evento** (los sponsors son Hedera, Uniswap, ENS, Tachi y ParticleCS), aunque sí aparece en otros eventos de ETHGlobal y Bloxchain la soporta. Se mide en el censo y listo.

**Lo que la verificación PQ hace y no hace (honestidad técnica):**
- Las firmas ML-DSA se verifican **off-chain**, en el SDK y en el rol guardián de la cuenta Bloxchain.
- **On-chain** se aplica el resultado: roles, lista permitida y revocación.
- No envolvemos ML-DSA en un SNARK clásico (Groth16), porque ese SNARK **no** es seguro ante computadores cuánticos.
- La verificación ML-DSA on-chain completa queda como trabajo futuro; Fireblocks la bajó a ~1,23 M de gas para ML-DSA-44.

---

## 8. Plan por sponsor

> **Orden de dependencias:**
> 1. RADAR funciona (base de todo).
> 2. Hedera: cuenta + HCS + cobro (no depende de nada más).
> 3. ENS en Sepolia (no depende de Hedera).
> 4. MIGRATE (necesita ENS).
> 5. Bloxchain (necesita ENS para leer Q-READY y MIGRATE para revocar).
> 6. Panel web y video.
>
> Hedera y ENS pueden avanzar **en paralelo**.

### 8.1 Hedera · Most Profitable Agent ($7.000: $4k / $2k / $1k)

| | |
|---|---|
| **Objetivo del sponsor** | Un agente que **se paga solo**: cobra a terceros reales, paga sus insumos y sigue vivo. **Gana el agente con las cuentas más sanas** |
| **Qué hacemos** | **RADAR es un agente de servicio**: vende escaneos de preparación cuántica por x402 (vía Blocky402) o HBAR, y con lo que cobra **compra su insumo** (un dato x402 del Bazaar o inferencia para redactar el informe). Cada ingreso, costo e informe va a un **tópico HCS** |
| **Por qué encaja** | El escaneo es un servicio que otros agentes **quieren** esta semana. Además, Hedera es un caso de estudio: su llave es pública por diseño y la red aún no tiene firmas PQ |
| **Requisitos que cumplir** | 1) Cuenta Hedera propia que **cobra** (≥1 pago por trabajo) y **gasta** (≥1 pago por insumo). 2) Libro de ingresos y costos con transacciones en HashScan. 3) Ingresos **de terceros** (no de wallets propias). 4) Repo público con README: setup, arquitectura y **modelo económico**. 5) Video |
| **Puntos extra** | Mainnet con ingresos reales (aunque sean pequeños) · **cobrar a agentes de otros equipos** · libro en HCS · ser descubrible (directorio / ENS / MCP) · identidad ERC-8004 o HCS-14 |
| **Pasos** | 1) Crear cuenta (portal / Scaffold HBAR). 2) Crear el tópico HCS `qepoch-books`. 3) Endpoint `/scan` con cobro x402 (Blocky402) y alternativa HBAR. 4) Al cobrar: escanear → pagar el insumo → escribir en HCS `{ingreso, costo, margen, hash del informe}`. 5) **Conseguir terceros:** ofrecer escaneos gratis o baratos a equipos en Discord ("¿tu agente es Q-READY?"); cada pago de otro equipo es oro. 6) Tabla de P&L en el panel |
| **Riesgo** | Sin un tercero que pague, no califica. Hay que empezar **hoy** a ofrecer escaneos en Discord |
| **Docs** | [Docs Hedera](https://docs.hedera.com/) · [Scaffold HBAR](https://docs.hedera.com/solutions/tools/scaffold-hbar) · [Hedera Agent Kit](https://github.com/hashgraph/hedera-agent-kit-js) · [Hedera Skills](https://github.com/hedera-dev/hedera-skills) · [Blocky402 quickstart](https://blocky402.com/docs/quickstart/) · [Mirror node REST API](https://docs.hedera.com/hedera/sdks-and-apis/rest-api) · [HashScan](https://hashscan.io/) · [Discord](https://hedera.com/discord) |

### 8.2 ENS · Best Integration of AI Agents with ENSv2 ($5.000: $2k / $1,5k / $1k / $500)

| | |
|---|---|
| **Objetivo del sponsor** | Que ENS le dé al agente un nombre que otros puedan **encontrar, verificar y pagar**. ENS no puede ser un adorno |
| **Qué hacemos** | El nombre ENS **es la insignia**: guarda la llave PQ, el epoch, el historial de rotación y el puntaje firmado. **Sobrevive a la migración**: cambian las llaves, el nombre no. GATE lo lee para decidir pagos. Además proponemos un **ENSIP nuevo** (Q-READY records) |
| **Por qué encaja** | La identidad hace trabajo real: continuidad tras la migración, verificación y decisión de pago. Es la lección de los ganadores (ENShell, ENSign) |
| **Requisitos que cumplir** | 1) Que sea **obvio** cómo ENS mejora la identidad. 2) Nombres registrados en **Sepolia o Mainnet** que **resuelvan** (Mainnet suma). 3) Demo funcional **sin valores fijos en el código**. 4) **Link a una demo en vivo** (el video solo no basta) |
| **ENSIPs a usar** | ENSIP-25 (vínculo a ERC-8004) · ENSIP-26 (`agent-endpoint[mcp]` de RADAR) · ENSIP-28 (cuentas que opera: la EVM y la de Hedera) · ENSv2 **EAC** para delegar: el operador del agente puede editar su endpoint, pero los registros `pq.*` solo los cambia una rotación válida |
| **Pasos** | 1) Registrar `qepoch.eth` en Sepolia (confirmar disponibilidad en app.ens.domains). 2) Subnombres `alice`, `bob`, `radar`. 3) Escribir los registros `pq.*` con ensjs / ens-cli. 4) En el panel, "escanea tu agente" **resuelve cualquier nombre ENS que escriba el juez** (sin valores fijos). 5) Rotación en vivo: el registro cambia y se ve en app.ens.domains. 6) `docs/ENSIP-draft-qready.md` |
| **Qué decir frente a Aegis** | Aegis puso el hash de la llave PQ en ENS **para sus propios agentes**, con un resolver propio. Nosotros proponemos un **esquema abierto** para **cualquier** agente, con epoch, historial y puntaje |
| **Docs** | [ENSIP-25](https://docs.ens.domains/ensip/25) · [ENSIP-26](https://docs.ens.domains/ensip/26) · [ENSIP-28](https://docs.ens.domains/ensip/28) · [ENSIP-31](https://docs.ens.domains/ensip/31) · [ENSv2](https://docs.ens.domains/ensv2/overview) · [Enhanced Access Control](https://docs.ens.domains/ensv2/enhanced-access-control/) · [ens-cli](https://github.com/ensdomains/ens-cli) · [ENSjs](https://github.com/ensdomains/ensjs) · [Deployments](https://docs.ens.domains/learn/deployments/) · [Building with AI](https://docs.ens.domains/building-with-ai/) |

### 8.3 ParticleCS · Best Governed Agentic App with Bloxchain ($1.750: $1k / $500 / $250)

| | |
|---|---|
| **Objetivo del sponsor** | Cuentas donde **ninguna llave tiene control ilimitado**, con reglas aplicadas **on-chain**. Hay que mostrar una acción **permitida** y una **rechazada** |
| **Qué hacemos** | La cuenta del agente después de migrar es una **BasicAccount gobernada**. Roles: el agente **pide**, el guardián Q-EPOCH **aprueba** (meta-tx, solo si hay doble firma válida y destino Q-READY) y el humano es **dueño**. El guard solo permite destinos Q-READY. **La llave vieja se revoca on-chain** |
| **Por qué encaja** | "Una llave clásica no debería tener control ilimitado en la era post-cuántica" es la tesis de Bloxchain aplicada a nuestro problema |
| **Requisitos que cumplir** | 1) **Última versión** de `@bloxchain/contracts` y `@bloxchain/sdk` con direcciones oficiales vigentes (verificadas el 3 dic: sdk 2.0.2, contracts 2.0.0; **volver a verificar antes de entregar**). 2) Red oficial (**Sepolia**) con ≥1 cuenta gobernada. 3) Repo con links al explorer + video de 2–4 min con una acción permitida y una rechazada **on-chain**. 4) **[Formulario de feedback](https://forms.gle/DKkTisEkeEeh7nay7)** y mencionarlo en el write-up |
| **Pasos** | 1) Crear la BasicAccount (BasicFactory) en Sepolia; el gas de mint es ~76,7 M, así que hay que pedir ETH de faucet temprano. 2) Configurar roles y guard. 3) Pago a Alice por meta-tx (para evitar el time-lock de 1 día) → permitido. 4) Pago a un destino no Q-READY → rechazado por el GuardController. 5) Tras la rotación, intentar con la llave vieja → rechazado. 6) Formulario |
| **Trampas** | El time-lock directo dura de 1 a 90 días: usar la vía meta-tx. No usar los contratos de `examples/` |
| **Docs** | [Developer docs](https://docs.bloxchain.app/developers) · [GitHub](https://github.com/PracticalParticle/Bloxchain-Protocol) · [Direcciones oficiales](https://github.com/PracticalParticle/Bloxchain-Protocol/blob/main/official-deployed-addresses.json) · [@bloxchain/sdk](https://www.npmjs.com/package/@bloxchain/sdk) · [@bloxchain/contracts](https://www.npmjs.com/package/@bloxchain/contracts) · [App](https://bloxchain.app) |

### 8.4 ¿Y Uniswap?
**No entra** (el máximo es 3 sponsors). Solo encajaría si RADAR cambiara sus ingresos con un swap, y eso es forzado. Si Bloxchain se cae, la alternativa más rápida es **quedarse con 2 sponsors**, no meter Uniswap a la fuerza.

### 8.5 Finalista ETHGlobal
Al entregar, elegir **"Finalist and Partner Prizes"**. Los criterios y los consejos de la final están en §12 y en [01_REGLAS](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md).

---

## 9. Competencia: qué hicieron otros y qué no vieron

### 9.1 Proyectos PQ en ETHGlobal (búsqueda en el showcase, 5 dic)

| Proyecto (evento) | Qué hace | ¿Premio? | Lo que no ve |
|---|---|---|---|
| **Aegis Wallet** (Open Agents 2026) | Agentes nuevos con llaves ML-DSA-65; Groth16 "comprime" la firma; hash de la llave PQ en ENS vía CCIP-Read; un oráculo depreca ECDSA automáticamente | No | Solo agentes **nuevos**. Su prueba ZK **no verifica ML-DSA** (confía en un prover off-chain) y Groth16 no es PQ. No mide ni migra agentes existentes |
| **Post Quantum Agent** (Cannes 2026) | Marketplace donde solo operan agentes con firma híbrida ECDSA + ML-DSA-44 | No | Solo para agentes que **nacen** ahí; sin censo ni migración |
| **Quantum Smart Wallet** (Mumbai) | Smart wallet PQ con nombres ENS | No | Para humanos; no para agentes ni flotas |
| **Quantum Safe** (Buenos Aires) | Hardware wallet con Falcon-512 | **Sí**, un premio de creatividad de sponsor | Hardware para humanos |
| **ERC-21 post-quantum** (Buenos Aires) | Tokens con pruebas ZK y alertas "quantum canary" | No | Activo, no agente |
| **MyQuantumKey** (Singapore) | Registrar hoy una llave para autenticarse en el futuro | No | Idea cercana a nuestro P2, pero sin agentes ni mercado |
| **QuantumPools** (HackMoney 2026), **ethvaultPQ**, **PQ Kings**, **Nexora** | Pools, bóvedas y wallets "PQ" | No | Igual que el resto: producto nuevo, sin medición |

**Lectura clave:** en ETHGlobal **casi ningún proyecto PQ ganó** (1 de ~11, y era hardware). La "billetera PQ" sola **no gana**. Lo que sí gana es **seguridad de agentes con demo de bloqueo** (ENShell), **datos y observabilidad de la economía de agentes** (The Wallet Shift, AgentIndex) y **evidencia adoptable hoy** (Tradewise, npmguard). Q-EPOCH se presenta en esas categorías ganadoras, **no** como "otra wallet PQ".

### 9.2 Fuera de ETHGlobal

| Proyecto | Qué hace | Lo que no ve |
|---|---|---|
| **PQSafe AgentPay** | Firma con ML-DSA-65 los "sobres de gasto" de AP2/ACP/x402 | El dinero sigue en la llave clásica |
| **quantum-agent-payments** | Diseño de smart account 4337 + ERC-1271 con ML-DSA | Solo diseño |
| **x402 wg-identity #28** | Propone `ml-dsa-65` como algoritmo de identidad de agentes | Propuesta sin herramienta |
| **Project Eleven** (Risq List), **Ellimist**, **Glassnode**, **Google Quantum AI** | Exposición de BTC/ETH por dirección o en total | Miden **monedas**, no **agentes** |
| **ENSIP-25 / 26** | Vinculan ENS con registros de agentes | Sin llaves PQ ni epochs |

### 9.3 Los huecos que ocupa Q-EPOCH
1. **El censo de agentes:** es la primera medición pública, y es multired.
2. **Migrar agentes que ya existen**, conservando su nombre y sus pagos, con la llave vieja revocada on-chain.
3. **La preparación como regla de mercado**, con una insignia verificable y un Gate on-chain.
4. **Un protocolo abierto**, no un producto cerrado: el ENSIP y el identificador alineado con x402.

---

## 10. Modelo de negocio

> En los criterios generales de ETHGlobal el modelo de negocio **no puntúa directamente**: va en una diapositiva o en 15 segundos del video. **Hedera sí lo exige** en el README ("modelo económico"). Por eso va completo en el README y breve en el video.

| Línea de ingreso | Quién paga | Precio indicativo |
|---|---|---|
| **Escaneo RADAR** por agente | El dueño del agente, un comprador o un marketplace | US$ 0,05–1 por escaneo vía x402 / HBAR |
| **Insignia Q-READY** (atestación firmada y renovable) | El dueño del agente | Suscripción mensual baja; renovación por epoch |
| **Migración asistida** (MIGRATE como servicio) | Operadores de flotas | Por agente migrado |
| **API de verificación / Gate** | Marketplaces y facilitadores x402 | Suscripción por volumen de consultas |
| **Informe de inventario criptográfico (CBOM)** para cumplimiento | Empresas con requisitos CNSA 2.0 | Por informe |
| **Índice público** | — | Gratis (marketing y bien público). Los datos detallados son de pago |

**Economía unitaria en la demo (Hedera):**
- ingreso por escaneo de un tercero;
- costo del insumo (dato x402 o inferencia);
- margen;
- todo registrado en HCS y visible en HashScan.

**Mercado:**
- más de 20.200 servicios x402 y unas 2.500 billeteras de cobro solo en un catálogo;
- más de 138 M de transacciones x402;
- el 50 % de las empresas aún no empezó su migración (PwC).

---

## 11. Visión a futuro: lo que sube el puntaje

Ideas para anticiparnos. Las marcadas con ★ son baratas y se pueden mostrar en la demo o en el README.

| Idea | Qué es | Por qué importa | ¿Entra? |
|---|---|---|---|
| ★ **TTR (time-to-rotate)** | Medir cuántos segundos tarda un agente en migrar por completo | Convierte la preparación en un número: *"Alice rotated in 4.2 s"* | Sí, P0 |
| ★ **CBOM para agentes** | Exportar el inventario criptográfico en formato **CycloneDX CBOM** | Habla el idioma de la NSA y del cumplimiento empresarial (el "inventario" que pidió la NSA) | P2 |
| ★ **Simulacro de Q-Day** | Un "simulacro de incendio": una alerta SIMULATED para toda la flota y medir quién rota a tiempo | Wow en la demo y producto para flotas | En la demo como alerta SIMULATED |
| **Agilidad de algoritmo** | El epoch cambia el algoritmo (ML-DSA → FN-DSA → leanSPHINCS) | Responde al artículo de Anthropic y a las hojas de ruta de Hedera y Ethereum | Sí, en el esquema |
| **Canario cuántico compartido** | Un feed público de señales de amenaza; las políticas Gate se endurecen solas, con aprobación humana | Aegis tiene un oráculo; el nuestro sería abierto y con humano en el circuito | Roadmap |
| **Seguros y crédito** | El puntaje Q-READY como dato de riesgo para aseguradoras y préstamos a agentes | Abre un mercado (el evento se llama *Agentic **Markets***) | Roadmap |
| **Verificación ML-DSA on-chain** | Verificador ML-DSA real (~1,2 M de gas) o frames EIP-8141 cuando lleguen | Elimina la confianza en el guardián off-chain | Roadmap |
| **Contribución a estándares** | Publicar el ENSIP y comentar en x402 #28 | Credibilidad de protocolo | Borrador en el repo. **Publicar fuera requiere su OK** |
| **Índice vivo** | Censo diario, ranking por red y "salón de agentes preparados" | Bien público que trae tráfico | P1 si sobra tiempo |

---

## 12. Cómo evalúan y qué hicieron los ganadores en su pitch

### 12.1 Criterios de ETHGlobal y cómo los atacamos

| Criterio | Pregunta del juez | Nuestra respuesta |
|---|---|---|
| **Technicality** | ¿Qué tan complejo y bien hecho está? | Censo multired real, ML-DSA-65, TLS PQ, rotación con doble firma, Bloxchain on-chain y HCS |
| **Originality** | ¿Idea o ángulo nuevo? | Primer censo de agentes + migración de agentes existentes + Gate de mercado. **No** es otra wallet PQ |
| **Practicality** | ¿Se puede usar hoy? | Funciona sobre agentes **reales**: escanea cualquier nombre o dirección. SDK, API y MCP |
| **Usability** | ¿Es intuitivo? | Un campo "escanea tu agente" + una insignia que se entiende en un segundo |
| **WOW** | ¿Deja impresión? | El contraste 91 % vs. 95 %, la migración en vivo con TTR y el rechazo on-chain de la llave vieja |

- **Primera ronda:** asíncrona; pasa ~20 %.
- **Final:** 4 min de demo + 3 de preguntas.
- **Sponsors:** juzgan por separado y solo los proyectos que los eligieron.

### 12.2 La estructura que usaron los ganadores

| Ganador | Estructura de su pitch | Qué copiamos |
|---|---|---|
| **ENShell** (Cannes, finalista) | Miedo concreto ("tu agente puede ser manipulado") → política atada a ENS → **demo de bloqueo en vivo** | El bloqueo on-chain en vivo (GATE) |
| **The Wallet Shift** (NY, finalista) | "El DeFiLlama de la economía de agentes": datos en vivo y consultables | El índice como producto de datos |
| **npmguard** (Cannes, finalista + premio en Lisbon) | Problema real → agentes auditan → resultado verificable on-chain → la CLI bloquea → modelo de cobro | Escaneo → informe firmado → bloqueo → cobro |
| **Tradewise** (Open Agents, 1º KeeperHub) | Servicio que cobra por x402 + **125 tests** + deployment en vivo: "se puede adoptar hoy" | Tests y deployment en vivo; "3 líneas de SDK" |
| **Federated Reserve** (Open Agents) | Escala + dinero real + narrativa clara | "2.500 agentes reales" |

**Patrón común:**
1. **Problema en una frase**, con algo real en juego.
2. **Dato o prueba** (no promesa).
3. **Demo en vivo** con un momento de "bloqueo" o de cambio visible.
4. **Evidencia** (tests, transacciones, URL en vivo).
5. **"Se puede usar hoy"**.
6. El modelo de negocio, como mucho, en **una** diapositiva.

### 12.3 Preguntas típicas en la final (prepararlas)
- *"¿Qué los inspiró?"* → La semana del 30 nov al 4 dic y la frase de Vitalik sobre las billeteras.
- *"¿Por qué no verifican ML-DSA on-chain?"* → Costo (~1,2 M de gas). Lo verifica un rol guardián y on-chain se aplica el resultado. No usamos SNARKs clásicos porque no son PQ.
- *"¿No es marketing del miedo?"* → No hay nada roto hoy. Medimos, no asustamos. El tono es preparación.
- *"¿Qué pasa si el algoritmo nuevo cae?"* → El epoch cambia de algoritmo: agilidad.
- *"¿Quién paga esto?"* → Marketplaces, flotas y empresas que necesitan cumplimiento. Y ya cobramos a terceros en Hedera (mostrar HashScan).

---

## 13. Guion del video y pitch

**Reglas:**
- 2 a 4 minutos; mínimo 720p; **voz humana** (Omar narra en inglés); nada acelerado.
- Intro de 20 s como máximo; diapositivas de 4 bullets como máximo.
- Si se usa un clip generado con IA, solo como gancho de 10–15 s, sin audio generado, y declarado en `AI_USAGE.md`.

| Tiempo | Pantalla | Narración (inglés) |
|---|---|---|
| 0:00–0:18 | Titulares de la semana (NSA, la declaración de las 8 empresas, Coinbase Code Red, Vitalik) | *"This week, the NSA, Cloudflare, Coinbase and Vitalik all said the same thing: the post-quantum migration is here, and it lives in the wallet. Humans will get a wallet update. Who updates the agents?"* |
| 0:18–0:55 | Panel RADAR: el índice con 4 números grandes | *"We scanned 2,500 paid AI agents across 15 networks. 91% already encrypt their traffic against quantum computers. But 95% still get paid with classical keys. Almost half have already published their public key, and on EVM chains those wallets hold 69% of the money. The pipe is quantum-safe. The wallet isn't."* |
| 0:55–1:20 | Diapositiva: Q-EPOCH = RADAR · MIGRATE · GATE + "an open protocol" | *"Q-EPOCH is an open protocol for agent quantum readiness. It measures every agent, migrates it to its next key without losing its name or its payments, and lets agents refuse to pay counterparties that aren't ready."* |
| 1:20–1:45 | "Scan your agent": se escribe un ENS real y aparece el puntaje | *"Any agent can be scanned by ENS name or address. Here's a real x402 agent: score 18. Exposed key, money at risk, no post-quantum key."* |
| 1:45–2:45 | MIGRATE en vivo con `alice.qepoch.eth`: alerta SIMULATED → pausa → conciliación → Rotation Statement con doble firma → fondos a una dirección nueva → ENS actualizado (app.ens.domains) → TTR | *"Alice gets a simulated quantum alert. She pauses, settles what's pending, and signs a rotation with both her old and her new ML-DSA key. Funds move to a fresh, never-spent address. Her ENS name now publishes her post-quantum key and epoch 2. Same name, same reputation, new key. Time to rotate: 4 seconds."* |
| 2:45–3:20 | GATE en el explorer de Sepolia: pago a Alice permitido; pago a un agente no preparado rechazado; llave vieja rechazada | *"Now the market enforces it. A buyer's governed account pays Alice: allowed. It tries to pay an unready agent: rejected on-chain. And Alice's old key? Rejected too."* |
| 3:20–3:35 | HashScan + HCS: ingresos y costos de RADAR | *"RADAR is itself a profitable agent on Hedera: it sells scans to other teams, buys its own data, and logs every cent to HCS."* |
| 3:35–3:50 | Cierre con logo y URL | *"Not quantum-proof. Quantum-ready: measured, migratable, recoverable. Q-EPOCH."* |

**Pitch de 30 segundos** (para el formulario y la final):
> This week the NSA, Cloudflare, Coinbase and Vitalik agreed: the post-quantum migration lives in the wallet. Humans will get an update; agents won't. We scanned 2,500 paid AI agents: 91% already speak post-quantum TLS, yet 95% get paid with classical keys, and almost half of those keys are already public. Q-EPOCH is an open protocol that measures every agent, migrates it to its next key without losing its name or payments, and lets agents refuse to pay counterparties that aren't ready. Not quantum-proof. Quantum-ready.

**Descripción corta para ETHGlobal** (máx. ~100 caracteres):
> *Open protocol that measures, migrates and enforces post-quantum readiness for AI agents.*

---

## 14. Plan de construcción por fases

| Fase | Qué | Depende de | Listo cuando |
|---|---|---|---|
| **F0** | Repo nuevo (Classic), README base, `AI_USAGE.md`, specs y este documento en `docs/` | — | Primer commit |
| **F1** | RADAR: los scripts del censo pasan a módulo; puntaje (P3); resultado en JSON | F0 | `npm run census` reproduce las cifras |
| **F2** | Hedera: cuenta, tópico HCS, `/scan` con cobro y compra de insumo | F1 | 1 cobro de un tercero + 1 gasto en HashScan |
| **F3** | ENS: `qepoch.eth` en Sepolia, subnombres y registros `pq.*` | F0 | Se resuelven en app.ens.domains |
| **F4** | MIGRATE: doble firma, Rotation Statement, actualización ENS y TTR | F3 | Alice pasa de epoch 1 a 2 en vivo |
| **F5** | Bloxchain: cuenta, roles, guard, permitido / rechazado y revocación | F3, F4 | 3 transacciones en el explorer de Sepolia |
| **F6** | Panel web en Vercel + MCP | F1–F5 | URL pública estable |
| **F7** | Video, página de ETHGlobal, formularios de Bloxchain y checklist | Todo | Enviado antes de las 12:00 EST del domingo |

**Commits:** pequeños y frecuentes, uno por paso. Nada de un commit gigante (ver [01_REGLAS](01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md)).

**Si falta tiempo, se recorta en este orden:**
1. CBOM;
2. MCP;
3. censo ERC-8004;
4. Bloxchain (se presenta con 2 sponsors).

**Nunca se recortan:** el censo, ENS en vivo, MIGRATE y Hedera con un tercero.

---

## 15. Riesgos y cómo comunicar con honestidad

| Riesgo | Mitigación |
|---|---|
| "Es marketing del miedo" | Decir explícitamente: ningún algoritmo desplegado está roto hoy; ~96 qubits lógicos vs. miles necesarios. **Medimos, no asustamos** |
| "Ya hay wallets PQ para agentes" | Nos posicionamos como **censo + migración de agentes existentes + regla de mercado**, y como protocolo. La tabla de §9 lo muestra |
| No aparece un tercero que pague en Hedera | Ofrecer escaneos en Discord **desde ya**. Plan B: presentarlo igual y declarar el estado |
| Faucet de Sepolia insuficiente (mint de Bloxchain ~76,7 M de gas) | Pedir ETH temprano; Base Sepolia es más barata si no se necesita ENS ahí |
| Las cifras del censo cambian | Fechar todo ("snapshot 5 dic 2026") y dejar los scripts para reproducirlo |
| Confianza en el guardián off-chain | Decirlo en el README y presentar la verificación on-chain como trabajo futuro |
| Nombre ENS ocupado | Confirmar `qepoch.eth` antes de registrar; alternativas: `q-epoch.eth`, `qready.eth` |

**Palabras prohibidas:** "quantum-proof", "unbreakable", "impenetrable", "100 % seguro".
**Palabras correctas:** "quantum-ready", "measured", "migratable", "recoverable", "prepared".

**Matices de los datos:**
- Una llave expuesta **no** significa dinero en peligro hoy: significa estar primero en la fila el día que exista un computador cuántico capaz.
- Una llave sin usar (nonce 0) tampoco es segura: se expone en el primer gasto.

---

## 16. Calificación

| Criterio | Peso | Ficha 05 (mañana) | **Maestro (ahora)** | Por qué cambia |
|---|---|---|---|---|
| Originalidad | 20 % | 8,5 | **9** | Ahora es un **protocolo** (4 reglas + ENSIP) y suma TTR y la revocación on-chain de la llave vieja. Nadie en ETHGlobal hizo censo + migración + Gate |
| Wow | 20 % | 9,5 | **9,5** | El dato es ahora multired y más sólido (2.517 billeteras, 2.777 servidores, 15 redes) |
| Encaje con sponsors | 15 % | 8 | **8,5** | Plan concreto por sponsor; ENS con ENSIP-25/26/28 + EAC; Bloxchain con 3 escenas on-chain |
| Técnica | 15 % | 8,5 | **9** | Censo multired + TLS + ML-DSA + rotación con doble firma + Bloxchain + HCS + MCP |
| Practicidad e impacto | 10 % | 9 | **9** | Funciona sobre agentes reales hoy |
| Factibilidad | 10 % | 7,5 | **7** | El alcance creció; hay un orden de recorte claro |
| Momento y equipo | 10 % | 10 | **10** | La semana más caliente del tema |
| **Total** | | **8,7** | **8,9** | |

**Qué la llevaría a 9,2–9,5:**
- un **tercero real** que pague en Hedera (idealmente otro equipo, en mainnet);
- el juez escaneando **su propio agente** en la URL en vivo;
- tests visibles (≥30, siguiendo las 32 pruebas de Ale);
- el borrador de ENSIP bien escrito.

**Qué la bajaría:**
- presentarlo como "otra wallet PQ";
- cifras sin script;
- una demo con valores fijos;
- dejar el video para el último minuto.

---

## 17. Fuentes y documentación

**Noticias y contexto:**
- Vitalik y las billeteras PQ: [Crypto Briefing](https://cryptobriefing.com/ethereum-pqai-eip-8141-leansphincs-wallet/) · [TokenPost](https://www.tokenpost.com/news/technology/68015) · [CryptoTimes](https://www.cryptotimes.io/2026/12/04/vitalik-says-ethereums-post-quantum-wallet-shift-for-users-will-be-fairly-simple/)
- Hedera PQ: [Hedera blog](https://hedera.com/blog/post-quantum-cryptography-and-blockchain/) · [Resumen de la hoja de ruta (Autheo)](https://www.autheo.com/signals/hedera-post-quantum-cryptography-roadmap-april-2026)
- Cloudflare PQ: [Cloudflare Radar](https://radar.cloudflare.com/post-quantum)
- Video de Platzi "Por qué el temor cuántico de la criptografía": [YouTube](https://www.youtube.com/watch?v=mIlpvChBwj0)
- Exposición BTC/ETH: [Project Eleven (The Block)](https://www.theblock.co/news/ecosystems/2026-05-06-project-eleven-warns-quantum-moment-all-at-once-q-day-early-2030-400274) · [Ellimist](https://glama.ai/mcp/connectors/trade.ellimist/ellimist/tools/quantum_exposure_index) · [Blokz: agentes y "harvest now"](https://www.blokz.dev/articles/harvest-now-decrypt-later-the-quantum-threat-to-ai-agent-wallets)

**Competencia:**
- [Aegis Wallet](https://ethglobal.com/showcase/aegis-wallet-754mm) · [Post Quantum Agent](https://ethglobal.com/showcase/post-quantum-agent-b45st) · [Quantum Smart Wallet](https://ethglobal.com/showcase/quantum-smart-wallet-havad) · [Quantum Safe](https://ethglobal.com/showcase/quantum-safe-ca44q) · [ERC-21 post-quantum](https://ethglobal.com/showcase/erc-21-post-quantum-x9r85) · [MyQuantumKey](https://ethglobal.com/showcase/myquantumkey-ib1ys) · [QuantumPools](https://ethglobal.com/showcase/quantumpools-n2s8h)
- [PQSafe](https://github.com/PQSafe/pqsafe) · [quantum-agent-payments](https://github.com/CodebyAnandi/quantum-agent-payments) · [x402 wg-identity #28](https://github.com/x402-foundation/wg-identity/issues/28) · [Crítica a Groth16 como capa PQ (ethresear.ch)](https://ethresear.ch/t/upgrade-any-ethereum-wallet-to-post-quantum-security-in-one-transaction-using-zk-proofs-with-a-hidden-public-key/24754)

**Técnica:**
- [x402](https://x402.org) · [Catálogo x402 Bazaar (API)](https://api.cdp.coinbase.com/platform/v2/x402/discovery/resources) · [ERC-8004](https://ercs.ethereum.org/ERCS/erc-8004)
- [@noble/post-quantum](https://github.com/paulmillr/noble-post-quantum) · [CycloneDX CBOM](https://cyclonedx.org/capabilities/cbom/)

**Sponsors:** enlaces completos en §8 y en [04_SPONSORS_PASO_A_PASO](04_SPONSORS_PASO_A_PASO.md).

**Datos propios:** [evidencia_Q-EPOCH/](../../research/census-2026-12-05/RESULTS.md). Los scripts `1_bajar_catalogo_x402.mjs`, `2_censo_multired.mjs` y `3_censo_tls_completo.mjs` reproducen las cifras.
