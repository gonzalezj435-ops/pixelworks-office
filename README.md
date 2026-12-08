# PixelWorks · Oficina virtual de agentes IA

Demo isométrica estilo Habbo donde tu agencia de IA tiene pisos, agentes y tareas.
Camila (recepción) es tu asistente personal; el mensajero reparte los briefs; cada rol
tiene su agente y su escritorio.

---

## 1. Arrancar la oficina (2 minutos)

Abre una terminal en la carpeta `pixelworks` y ejecuta:

```powershell
cd "C:\Users\gonza\OneDrive\Documents\Proyecto predeterminado\pixelworks"
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run dev
```

Abre <http://localhost:5180> y pulsa **▶ Entrar a mi agencia**.

> En Windows usa `npm.cmd`. El comando `npm` normal puede fallar por la política de
> ejecución de PowerShell.

### Qué puedes hacer ahora mismo (todo local, sin cuentas)

| Acción | Cómo |
| --- | --- |
| Moverte | `WASD`, flechas, clic en el suelo o la cruceta |
| Sentarte | Clic en un sofá, sillón, silla, taburete o banco |
| Beber agua | Clic en el dispensador (el avatar camina, bebe y vuelve) |
| Encender / apagar | Clic en una lámpara |
| Usar lo que tengas cerca | Tecla `E` |
| Levantarte | Cualquier tecla de movimiento o clic fuera del asiento |
| Cambiar de piso | Rail de la izquierda o botón **Pisos** |
| Hablar con Camila | Clic en su sprite, en la recepción |
| Delegar una tarea | Panel de Camila → **Delegar a …** |
| Ver el mensajero | Se mueve solo por la recepción y entrega el sobre |
| Aprobar publicaciones | **Aprobaciones** en la barra superior |
| Editar un piso | Botón **Editar** → muebles, suelo y pared |
| Guardar la edición | **Guardar** en el panel del editor |

Todo se guarda en `localStorage`. Al recargar, los pisos editados siguen ahí.

La oficina es **navegable e interactiva** como un Habbo: al hacer clic en un mueble el
avatar busca una ruta real rodeando mesas, plantas y paredes (A* sobre la sala), se
sienta o usa el objeto, y muestra burbujas. Nada de teletransportes.

---

## 2. Conectar agentes REALES (el paso importante)

La demo simula a los agentes. El **puente** (`server/bridge.mjs`) es lo que permite que
un agente de verdad —Hermes, Claude Code, n8n o tu propio script— aparezca dentro de la
oficina y reporte lo que está haciendo.

### 2.1 Arrancar el puente

En una **segunda** terminal, sin cerrar la primera:

```powershell
cd "C:\Users\gonza\OneDrive\Documents\Proyecto predeterminado\pixelworks"
& "C:\Program Files\nodejs\npm.cmd" run bridge
```

Debe imprimir:

```
PIXELWORKS · puente de agentes
http://localhost:5181/api/state
```

### 2.2 Ver el ciclo completo de un agente

En una **tercera** terminal:

```powershell
cd "C:\Users\gonza\OneDrive\Documents\Proyecto predeterminado\pixelworks"
& "C:\Program Files\nodejs\npm.cmd" run demo-agent
```

Ve al **piso 4 · Sala de Agentes IA** y abre **Agentes**. Verás a Hermes entrar,
ponerse a trabajar y terminar. El panel muestra el estado en vivo y el registro de
eventos.

### 2.3 Reportar tu propio agente (una línea)

```powershell
node scripts/heartbeat.mjs --agent "Luna" --role "Dirección creativa" --state working --task "Portada de diciembre"
```

Estados aceptados: `working`, `thinking`, `idle`, `done`, `asleep`, `offline`
(también en español: `trabajando`, `pensando`, `listo`…).

Para que el agente siga "vivo", repite el latido cada 30 s:

```powershell
node scripts/heartbeat.mjs --agent "Luna" --state working --task "Portada de diciembre" --loop 30
```

Si el agente deja de latir:

- 0–60 s → **en línea**
- 60–120 s → **sin latido** (sigue dibujado, atenuado)
- +120 s → **fuera** (desaparece de la sala)

### 2.4 Enviar eventos al chat de la oficina

```powershell
node scripts/heartbeat.mjs --agent "Luna" --state working --task "Portada" `
  --event "Generando 3 variantes de portada" --kind tool
```

`kind`: `info`, `tool`, `done`, `error`.

### 2.5 Conectar Hermes de verdad

Hermes solo tiene que hacer dos cosas: **latir** mientras trabaja y **avisar** cuando
termine. Dos opciones:

1. **Desde un script de Hermes** (recomendado): llama a `scripts/heartbeat.mjs` al
   empezar y al terminar cada skill.
2. **Desde su webhook**: haz que un Edge Function / n8n reciba el evento de Hermes y
   haga un `POST` a `http://localhost:5181/api/heartbeat` con el nombre del agente.

Formato exacto del latido:

```json
POST http://localhost:5181/api/heartbeat
{
  "agent": "Luna",
  "role": "Dirección creativa",
  "state": "working",
  "task": "Portada de diciembre"
}
```

La oficina hace *polling* cada 2,5 s. No hace falta tocar el frontend: el agente
aparece solo en la Sala de Agentes IA y en el panel **Agentes**.

### 2.6 Conectar Claude Code (hooks)

PixelWorks incluye un hook listo para Claude Code. Copia esto en el archivo
`.claude/settings.json` de tu proyecto (o en `~/.claude/settings.json` para todos):

```json
{
  "hooks": {
    "SessionStart": [
      { "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ],
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ],
    "PreToolUse": [
      { "matcher": "*", "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ],
    "PostToolUse": [
      { "matcher": "*", "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ],
    "SessionEnd": [
      { "hooks": [{ "type": "command", "command": "node \"C:/Users/gonza/OneDrive/Documents/Proyecto predeterminado/pixelworks/scripts/claude-hook.mjs\"" }] }
    ]
  }
}
```

Qué verás en la oficina:

| Evento de Claude Code | En la oficina |
| --- | --- |
| `SessionStart` | aparece y saluda |
| `UserPromptSubmit` | pasa a **pensando** con tu instrucción |
| `PreToolUse` | pasa a **trabajando** con la herramienta que usa |
| `Stop` | pasa a **tarea completada** |
| `SessionEnd` | se desconecta |

Personaliza el nombre y el rol:

```powershell
$env:PIXELWORKS_AGENT="PixelWorks Dev"
$env:PIXELWORKS_ROLE="Ingeniería"
```

El hook nunca bloquea a Claude: si el puente está apagado, termina en silencio.

### 2.7 Cualquier IA (sin Claude Code)

El puente **no depende de Claude Code**. Cualquier modelo o herramienta que pueda
hacer una petición HTTP puede vivir en la oficina. Hay tres formas, de la más simple
a la más completa.

#### A. Una URL (sirve para casi todo)

```
http://localhost:5181/api/report?agent=ChatGPT&state=working&task=Analizando%20los%20KPIs
```

Puedes abrirla en el navegador, usarla como herramienta de un agente, pegarla en un
nodo de n8n/Make/Zapier o pasársela a un modelo con acceso a web. Acepta además
`role`, `event`, `kind` y `color`. Los estados son `working`, `thinking`, `idle`,
`done`, `asleep` y `offline`.

#### B. POST en JSON (para `fetch`, funciones o webhooks)

```json
POST http://localhost:5181/api/report
{
  "agent": "Gemini",
  "role": "Redes",
  "state": "working",
  "task": "Preparando el calendario",
  "event": "Generando 5 ideas",
  "kind": "tool"
}
```

Es el mismo cuerpo que acepta `/api/heartbeat`. Una sola llamada actualiza el estado
y, si mandas `event`, también el feed.

#### C. CLI (para agentes de terminal o scripts)

```powershell
node scripts/heartbeat.mjs --agent "GPT-5" --role "Investigación" --state working --task "Buscando datos" --event "3 fuentes encontradas" --kind tool
```

Con `--loop 30` mantiene el latido cada 30 segundos.

#### D. Function calling / herramientas

`agent-tool.json` contiene el esquema listo para declarar `pixelworks_report` como
herramienta en OpenAI, Anthropic, Gemini, Mistral, Ollama o cualquier API compatible
con *tool calling*. El modelo solo tiene que llamar a la función; tu código hace el
POST a `/api/report`.

#### E. Prompt listo para pegar

`AGENT_PROMPT.md` es un prompt que puedes pegar al inicio de cualquier conversación
para que el modelo reporte su estado por su cuenta. Incluye la regla, los estados y
ejemplos de URL.

#### Qué método usar

| Tu IA puede… | Usa |
| --- | --- |
| Abrir URLs o hacer `fetch` | **A** (URL) |
| Llamar funciones/herramientas | **D** (`agent-tool.json`) |
| Ejecutar comandos | **C** (CLI) |
| Solo escribir texto | **E** (prompt) + que la persona pegue la URL |

El puente escucha en `127.0.0.1`: si quieres que un servicio en la nube reporte,
expón el puerto con un túnel (Cloudflare Tunnel, ngrok) y activa `PIXELWORKS_TOKEN`.

### 2.8 Seguridad del puente

Por defecto escucha solo en `127.0.0.1` y no pide token. Si lo expones fuera de tu
máquina, arranca con token:

```powershell
$env:PIXELWORKS_TOKEN="una-clave-larga"
& "C:\Program Files\nodejs\npm.cmd" run bridge
```

Y envía `Authorization: Bearer una-clave-larga` en cada petición.

---

## 3. Qué es demo y qué es real

| Pieza | Estado |
| --- | --- |
| Sala isométrica, avatar, colisiones, editor | **Real** (funciona en el navegador) |
| Camila, briefs, mensajero, aprobaciones | **Real como interfaz**, datos simulados |
| Agentes en vivo (puente HTTP) | **Real** (cualquier proceso puede latir) |
| Ejecución de tareas por IA | **Pendiente** de conectar Hermes |
| Login, multicuenta, base de datos | **Pendiente** de Supabase |
| Publicar en redes, enviar emails | **Pendiente** de APIs y aprobaciones |

La demo **no finge** integraciones: cuando algo no está conectado, el panel lo dice
("Puente apagado", "Datos locales · sin integraciones reales").

---

## 4. Arquitectura prevista (multicuenta)

```
Cliente (navegador)
  └─ React + canvas isométrico
       ├─ estado local (demo)  →  localStorage
       └─ polling /api/state   →  puente local (hoy)
                                   └─ Hermes / agentes (mañana)

Supabase (cuando toque)
  ├─ Auth        → una cuenta por cliente
  ├─ Postgres    → offices / rooms / agents / tasks / reports (con RLS por office_id)
  └─ Storage     → sprites, informes, exports

Hermes
  ├─ Camila (orquestador): recibe el brief, elige agente y delega
  ├─ Un perfil por rol: copy, imagen, investigación, redes, KPIs, QA…
  └─ Aprobaciones a nivel de herramienta antes de publicar o gastar
```

### Próximos pasos técnicos

1. **Supabase**: crear proyecto, tablas `offices`, `rooms`, `agents`, `tasks`,
   `approvals`, `reports`; activar RLS por `office_id`.
2. **Sustituir `localStorage`** por repositorios que hablen con Supabase, dejando la
   demo como modo invitado.
3. **Camila real**: Edge Function que recibe el brief, consulta el perfil Hermes del
   rol y crea la tarea.
4. **Latido desde Hermes**: cada skill ejecuta `heartbeat` al empezar y `event` al
   terminar; el resultado se guarda como informe de la tarea.
5. **Aprobaciones reales**: la herramienta de publicación comprueba el estado de la
   aprobación antes de ejecutar.
6. **Aislamiento por cliente**: cada `office_id` tiene sus salas, agentes, tareas e
   informes; ninguna consulta puede cruzar de una oficina a otra.

---

## 5. Mapa de archivos

```
pixelworks/
├─ src/
│  ├─ components/
│  │  ├─ GameCanvas.tsx   render, input, clics, mensajero, agentes en vivo
│  │  ├─ Panels.tsx       Camila, agentes, tareas, editor, mensajes…
│  │  ├─ Overlays.tsx     topbar, HUD, cruceta
│  │  └─ Welcome.tsx      pantalla de entrada
│  ├─ engine/
│  │  ├─ habbo.ts         proyección 2:1, baldosas, paredes, avatar
│  │  ├─ props.ts         mobiliario isométrico
│  │  └─ roomSpecs.ts     las 10 salas
│  ├─ data/
│  │  ├─ content.ts       agentes, briefs, tareas, mensajes
│  │  └─ catalog.ts       catálogo de muebles y presets
│  ├─ state/
│  │  ├─ store.ts         estado, persistencia, delegación, editor
│  │  └─ live.ts          polling del puente
│  └─ types.ts
├─ server/bridge.mjs      puente HTTP para cualquier IA
├─ scripts/
│  ├─ heartbeat.mjs       latido de un agente (CLI)
│  ├─ claude-hook.mjs     adaptador opcional para Claude Code
│  └─ agent-demo.mjs      ciclo completo de demostración
├─ agent-tool.json        esquema de función para tool calling
├─ AGENT_PROMPT.md        prompt universal para pegar en cualquier modelo
└─ README.md
```

---

## 6. Problemas frecuentes

**El panel dice "Puente apagado".**
El puente no está corriendo. Arranca `npm run bridge` y espera 3 segundos.

**El agente no aparece en la sala.**
Comprueba `http://localhost:5181/api/state` en el navegador. Debe listar el agente.
Si aparece pero no lo ves, estás en otro piso: la Sala de Agentes IA es el **piso 4**.

**`npm` no funciona en PowerShell.**
Usa `& "C:\Program Files\nodejs\npm.cmd" run dev`.

**Quiero volver al diseño original de una sala.**
**Editar** → **Restablecer** → **Guardar**.

**Quiero borrar todo el estado de la demo.**
Panel **Salir** → reiniciar el día, o borra la clave `pixelworks-state-v1` en
`localStorage`.
