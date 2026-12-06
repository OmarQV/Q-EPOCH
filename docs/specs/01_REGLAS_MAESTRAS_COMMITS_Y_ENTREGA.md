# Reglas maestras: commits, entrega y lo que revisa el jurado
**Q-EPOCH · ETHGlobal Agentic Markets 2026 · leído del sitio oficial el 5 dic 2026, noche**

> **Para qué sirve:** que no incumplamos ninguna regla, aviso o condición de ETHGlobal ni de los sponsors.
> **Cómo usarlo:** antes de cada commit, mira la §2. Antes de entregar, la §9. Si una regla de aquí choca con lo que alguien (o una IA) propone, **gana este archivo**.
> **Fuentes:** formulario del proyecto (`/events/agenticmarkets/project`), *Info → Key information / Rules / Judging* y la ventana "Acknowledge Submission Guidelines" que se aceptó al crear el proyecto.

---

## 0. Datos que no se pueden olvidar

| Dato | Valor |
|---|---|
| **Cierre de entregas** | **Domingo 6 dic 2026, 12:00 pm EST = 13:00 Bolivia.** No se aceptan entregas tardías |
| **Juzgamiento en vivo (ronda 2)** | **Lunes 7 dic 2026, 12:00 pm EST = 13:00 Bolivia** (solo si pasamos la ronda 1). El demo en vivo **debe seguir funcionando** ese día y toda la semana de juzgamiento (hasta el 10 dic) |
| Track | **Building from Scratch** (Classic). Ya está elegido en el formulario |
| Tipo de entrega | **Top 10 Finalist & Partner Prizes**. Ya está elegido |
| Sponsors (máx. 3) | **Hedera · ENS · ParticleCS (Bloxchain)**. Ya están marcados |
| Repo | https://github.com/OmarQV/Q-EPOCH (**público**, creado el 5 dic 2026 a las 20:15 Bolivia) |
| Equipo en ETHGlobal | Omar Quispe Vargas (Fullstack Developer) · Alejandro Cosulich (Product Designer) |
| **Ronda 1 (filtro asíncrono)** revisa | 1) **Calidad del video** · 2) **Calidad del demo en vivo** · 3) **Uso correcto del historial de commits** |

---

## 1. Lo que firmamos al crear el proyecto (y lo que firmaremos al enviar)

**Ventana "Acknowledge Submission Guidelines"** (ya aceptada):
- [x] Empezar la entrega con anticipación.
- [x] Hacer commits frecuentes en un repo **público** de GitHub, sin commits con muchos cambios. **Los jueces revisan todo el código a mano.**
- [x] Para la final: **despliegue en vivo** (no sirve un video, el repo ni slides: tiene que estar desplegado y accesible para cualquiera con el link).
- [x] **Video subido a ETHGlobal**: de 2 a 4 min, mínimo 720p, audio **sin música**.
- [x] Formulario completo.
- [x] Repo público de GitHub.
- [x] Aceptar que ETHGlobal verifica todo esto antes del juzgamiento final. **Si falta algo, es inválido, no se puede abrir o está incompleto, el proyecto sale de la cola de juzgamiento principal.**

**Sección "Final" del formulario** (se marca al enviar):
- [ ] El proyecto empieza **desde cero**.
- [ ] Uso GitHub y hago commits frecuentes.
- [ ] El código será **open source**.
- [ ] **No** presentaré este proyecto en otra hackathon.
- [ ] Cumpliré todas las reglas oficiales de ETHGlobal.
- [ ] Confirmo que **todo se construyó durante esta hackathon** y nada antes del evento.
- [ ] Además: "Your repositories have passed all automated checks". ETHGlobal corre **chequeos automáticos del repo** (botón *Rerun checks*). Hay que verlos en verde antes de enviar.

---

## 2. Reglas de commits (las 15 de oro)

| # | Regla | Por qué |
|---|---|---|
| C1 | **Commits pequeños y frecuentes**: uno por cada paso lógico, cada **20–45 min** de trabajo como máximo | Regla oficial: "commit frequently, not small commits with large changes". La ronda 1 revisa el historial |
| C2 | **Tamaño guía: ≤ 300 líneas cambiadas por commit** (sin contar lockfiles). Si pasa de eso, divídelo | Evita parecer código traído de afuera |
| C3 | **Nunca un commit gigante** del tipo "initial commit con todo", "subí el proyecto" o "final version" | "Submissions with large single commits or missing histories **may be disqualified**" |
| C4 | **Nunca reescribir el historial**: nada de `git push --force`, `rebase` del historial publicado ni `squash` de lo ya subido | El historial es la prueba de que trabajamos durante el evento |
| C5 | **Push seguido** (al menos cada hora). El historial local no cuenta si no está en GitHub | Las fechas de push también se ven |
| C6 | **Formato de mensaje:** `tipo(ámbito): qué hace` en inglés. Tipos: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`. Ej.: `feat(radar): score agent by ENS name` | Un juez entiende el progreso leyendo el log |
| C7 | **El mensaje describe lo que hace el commit**, no "wip", "update", "asdf" ni "changes" | Un historial ilegible se lee como mala señal |
| C8 | **Cada integrante commitea con su propia cuenta** (el correo de su GitHub configurado en `git config user.email`). Si Ale diseña, que suba sus assets y textos él mismo | Muestra trabajo de equipo real; ETHGlobal liga los commits a las personas |
| C9 | **Commits asistidos por IA: agregar la línea** `Co-Authored-By: Claude <noreply@anthropic.com>` (o la herramienta que corresponda) | Transparencia exigida por la regla de IA (§4) |
| C10 | **Los lockfiles y el scaffolding van en un commit aparte** (`chore: scaffold next app`, `chore: add lockfile`) | Así se ve que el código generado por plantilla no es "nuestro" |
| C11 | **Las dependencias externas se declaran** en el README ("Libraries & boilerplates used") | Regla: "you're welcome to use libraries and starter kits, but be transparent" |
| C12 | **NUNCA commitear secretos**: llaves privadas, `.env`, mnemonics, API keys. Usa `.env.example` con valores vacíos y `.env` en `.gitignore` **desde el primer commit** | El repo es público: una llave filtrada se vacía en minutos. Y un repo con secretos no se puede "arreglar" sin reescribir el historial (C4) |
| C13 | **No commitear datos grandes**: el `catalog.json` del censo pesa decenas de MB. Se commitea el **script** y un **resumen** (`census-summary.json`, < 1 MB) | Mantener el repo revisable |
| C14 | **Las fechas deben ser reales.** No usar `--date`, no cambiar el reloj, no importar commits de otro repo | Sería fraude: descalificación |
| C15 | **El último commit de código, antes de las 12:00 EST del domingo.** Después solo docs si hace falta (y mejor nada) | Los jueces comparan la hora de los commits con el cierre |

**Ritmo sugerido:** `pull` → trabajo de 20–40 min → tests → `commit` → `push`. Repetir.

---

## 3. "Desde cero": qué se puede y qué no

| Se puede | No se puede |
|---|---|
| Librerías públicas (npm), starter kits y plantillas oficiales (create-next-app, Scaffold HBAR), **declaradas** | Copiar código **específico de este proyecto escrito antes del inicio del evento** (2–3 dic) |
| Código escrito **durante el evento** (los scripts del censo son del 5 dic) | Traer los laboratorios previos de Ale (firmas, TLS, máquina de estados) **si se escribieron antes del evento**. **Regla práctica: se reescriben desde cero en el repo**, usándolos solo como referencia de diseño, y se declara así |
| Documentos de investigación y specs creados durante el evento, **incluidos en el repo** (`docs/specs/`) | Diseños o assets previos del proyecto |
| Usar herramientas de IA, **con atribución** | Presentar Q-EPOCH en **otra** hackathon |

**Si algo se reutiliza, se declara** en el README, sección "What existed before vs. what we built": qué era, de dónde vino y qué es nuevo.

---

## 4. Uso de IA (regla oficial) y cómo cumplirla

1. **Atribución:** documentar dónde y cómo se usó IA: qué archivos, qué partes del código y qué assets.
   - Va en `AI_USAGE.md`, en la raíz del repo.
   - Va también en el campo del formulario *Tech stack → "Describe how AI tools were used"*.
2. **Participación:** la IA asiste; no hace el proyecto entero. Un proyecto "solo IA" **puede quedar fuera de premios y de la final**.
   - **Decisiones, revisión, pruebas, integración con sponsors, video y voz: equipo humano.** Dejar rastro: commits humanos, revisiones y notas.
3. **Spec-driven development:** si usamos specs o prompts para dirigir a la IA, **hay que subir todos** los specs, prompts y artefactos de planificación.
   - **Q-EPOCH lo hace:** `docs/specs/` lleva el documento maestro, la ficha, la propuesta, las reglas, este archivo y `CLAUDE.md`.

**Plantilla mínima de `AI_USAGE.md`:**

```markdown
# AI usage
| Tool | Used for | Files / parts |
|---|---|---|
| Claude Code (Anthropic) | research, scaffolding, census scripts, SDK drafts, tests | radar/*, sdk/*, scripts/* (see commit trailers) |
| ... | ... | ... |
Human contributions: product decisions, protocol design (Q-READY, Epoch Rotation), sponsor integrations review, testing, video & narration (human voice).
Specs & prompts: docs/specs/
```

---

## 5. Video: reglas duras (si se incumplen, toca reenviarlo o descalifican)

| Regla | Consecuencia si se incumple |
|---|---|
| Entre **2 y 4 min** | La subida falla automáticamente |
| **≥ 720p** | La subida falla |
| **No acelerar** el video | **Descalificación** (lo revisan a mano) |
| **Voz humana**: prohibido text-to-speech o voz de IA | Piden reenviarlo |
| **No** solo música con texto en pantalla | Piden reenviarlo |
| **No** grabar con el celular | Piden reenviarlo |
| Audio **sin música** (aviso de la ventana de guías) | Riesgo en la verificación de la final |
| Intro ≤ 20 s · slides ≤ 4 bullets · mostrar el proyecto funcionando · se pueden cortar las esperas | Baja la calificación |

Además, el video **se reproduce durante el juzgamiento** y se publica en el Showcase. El guion está en [06_MAESTRO §13](06_MAESTRO_Q-EPOCH.md).

---

## 6. Estado del formulario en ETHGlobal (5 dic, noche)

| Sección | Campo | Estado | Pendiente / quién |
|---|---|---|---|
| **Project details** | Nombre, categoría (Security), emoji 🔑 | ✅ Guardado | — |
| | Demo link * | ✅ Guardado **temporalmente** con la URL del repo | **Cambiar por la URL de Vercel** cuando exista (Omar) |
| | Short description * | ✅ Guardado | — |
| | Description * (min 280) | ✅ Guardado | Ajustar cifras o funciones si cambian. **No prometer lo que no exista al entregar** |
| | How it's made * (min 280) | ✅ Guardado | Ajustar al final con lo realmente construido |
| | GitHub Repositories * | ❌ | **Omar:** *Add GitHub Account* (autorizar ETHGlobal en GitHub) → elegir `OmarQV/Q-EPOCH` |
| **Images** | Logo * (cuadrado, 512×512) | ❌ | Ale (diseño) |
| | Cover * (16:9, p. ej. 640×360) | ❌ | Ale |
| | Screenshots (**mínimo 3**) | ❌ | Capturas reales del panel, de la migración y de HashScan/Sepolia |
| **Tech stack** | Herramientas Ethereum, redes, lenguajes, frameworks, bases de datos, diseño, otras, uso de IA | ❌ | Llenar con [02_STACK](02_STACK_Y_ARQUITECTURA.md) §7 cuando el código exista |
| **Track & prizes** | Track: Building from Scratch · Finalist & Partner · Hedera + ENS + ParticleCS | ✅ Marcado | **No se guarda hasta completar lo de abajo** |
| | Por sponsor: *¿Cómo lo usas?* (min 20) | Escrito en [07_TEXTOS](07_TEXTOS_ETHGLOBAL.md) | Pegar de nuevo al final |
| | Por sponsor: **link a la línea de código** donde se usa (URL) | ❌ | **Permalink de GitHub con el hash del commit** (§7) |
| | Por sponsor: **nota de 1 a 10** de facilidad de uso + **feedback** (min 30) | ❌ | Escribirlo con la experiencia **real** al integrar (Omar) |
| **Video** | Demo video * (.mp4/.mov) | ❌ | Omar graba y narra |
| **Future** | Interés en grants o aceleradoras | ❌ | Recomendado: marcar el interés (no cuesta nada) |
| **Final** | 6 casillas + *Submit project* + chequeos automáticos | ❌ | **Omar**, al final |

> Recuerda: se puede **enviar y seguir editando** hasta el cierre. Lo más seguro es enviar una versión completa el domingo temprano y luego mejorarla.

---

## 7. Cómo sacar el "link a la línea de código" que pide cada sponsor
1. En GitHub, abre el archivo donde se usa el sponsor (p. ej. `packages/sdk/src/ens.ts`).
2. Presiona `y`: la URL cambia del branch al **hash del commit** (permalink que no se rompe).
3. Haz clic en el número de línea; con Shift + clic seleccionas un rango.
4. Copia la URL, que queda así: `https://github.com/OmarQV/Q-EPOCH/blob/<sha>/packages/sdk/src/ens.ts#L20-L45`.

Uno por sponsor:
- **Hedera:** la escritura en HCS o el cobro x402.
- **ENS:** `setText` de Q-READY.
- **Bloxchain:** la creación de la cuenta, el guard o el pago rechazado.

---

## 8. Requisitos por sponsor que, si faltan, nos dejan fuera

| Sponsor | Requisito duro | Falta típica que descalifica |
|---|---|---|
| **Hedera** (Most Profitable) | Cuenta propia que **cobra ≥1 pago de un tercero** y **paga ≥1 insumo**; libro de ingresos y costos visible en HashScan; README con **modelo económico** | Que todos los pagos vengan de **wallets propias** (no cuentan) |
| **ENS** | Nombres registrados en **Sepolia o Mainnet** que **resuelvan**; **demo en vivo con link**; **nada fijo en el código**; que ENS haga trabajo real | Mandar solo video; nombres o datos fijos en el código |
| **ParticleCS / Bloxchain** | **Última versión** de `@bloxchain/sdk` y `@bloxchain/contracts` con direcciones oficiales vigentes; red oficial; ≥1 cuenta gobernada; video con una acción **permitida** y una **rechazada on-chain**; **formulario de feedback** + mencionarlo en el write-up | Usar una versión vieja; no llenar el [formulario](https://forms.gle/DKkTisEkeEeh7nay7) |
| **Los tres** (en el formulario) | Explicación de uso, link a la línea de código, nota 1–10 y feedback | Dejar un campo vacío: no se puede guardar la sección |

---

## 9. Faltas y lo que nos cuestan

| Falta | Qué pasa | Gravedad |
|---|---|---|
| Entregar tarde | No se acepta | 🔴 Fatal |
| Commit gigante o historial faltante | **Posible descalificación**; ronda 1 mal evaluada | 🔴 |
| Código o diseño previo al evento sin declarar | Pierde **sponsors y final** | 🔴 |
| Video acelerado | **Descalificación** | 🔴 |
| Repo privado o borrado | No se puede verificar: sale del juzgamiento | 🔴 |
| Sin demo en vivo (o caída el día del juzgamiento) | Sale de la cola de finalistas; ENS no califica | 🔴 |
| Video < 2 min, > 4 min o < 720p | No se puede subir | 🟠 (se arregla) |
| Voz de IA, música con texto o grabado con celular | Piden reenviarlo | 🟠 |
| Sin `AI_USAGE.md` o sin specs y prompts | Riesgo de quedar fuera de premios | 🟠 |
| "Todo lo hizo la IA" (sin aporte visible del equipo) | Puede quedar fuera de premios y de la final | 🟠 |
| Valores fijos en la demo de ENS | ENS no califica | 🟠 |
| Pagos de Hedera solo entre wallets propias | Hedera no califica | 🟠 |
| No llenar el feedback de Bloxchain | Bloxchain no califica | 🟠 |
| Prometer en la descripción algo que no funciona | Baja *Practicality* y la credibilidad en las preguntas | 🟡 |
| Secretos en el repo | Pérdida de fondos y exposición (no es regla, pero es grave) | 🔴 real |
| Mensajes de commit ilegibles | Mala impresión en la ronda 1 | 🟡 |
| Presentar Q-EPOCH en otra hackathon | Rompe lo que firmamos | 🔴 |

---

## 10. Checklist antes de presionar "Submit project"
- [ ] Repo público, README completo (qué es, cómo correrlo, arquitectura, **modelo económico**, sponsors con links, **qué existía antes vs. qué es nuevo**, librerías usadas).
- [ ] `AI_USAGE.md` + `docs/specs/`.
- [ ] `git log` con commits pequeños y legibles desde el 5 dic; ningún secreto (`git log -p | grep -i "private"` limpio).
- [ ] Demo en Vercel funcionando **en una ventana de incógnito** (sin sesión ni caché).
- [ ] Video de 2–4 min, ≥720p, voz humana, sin música, subido.
- [ ] Logo, cover y ≥3 screenshots subidos.
- [ ] Tech stack lleno, incluido el uso de IA.
- [ ] Los 3 sponsors con su explicación, permalink, nota y feedback.
- [ ] Formulario de Bloxchain enviado.
- [ ] Al menos 1 cobro de un **tercero** + 1 gasto visibles en HashScan.
- [ ] Nombres ENS resolviendo en Sepolia.
- [ ] Chequeos automáticos del repo en verde (*Rerun checks*).
- [ ] Demo link del formulario = URL de Vercel (no la del repo).
- [ ] Enviado antes de las **11:00 EST (12:00 Bolivia)** para tener margen.
