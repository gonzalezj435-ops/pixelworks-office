# Instrucciones para IAs que trabajan en PixelWorks

Lee esto antes de tocar el código.

---

## Qué es este proyecto

Oficina virtual isométrica estilo **Habbo Hotel** con agentes IA.
React + TypeScript + Vite, canvas 2D con pixel art, sin frameworks de UI externos.

**URL pública**: https://gonzalezj435-ops.github.io/pixelworks-office/
**Repo**: https://github.com/gonzalezj435-ops/pixelworks-office

---

## Cómo ejecutarlo

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # compila y genera dist/
npm run bridge     # servidor de agentes en :5181 (opcional)
```

`npm` en Windows: usar `C:\Program Files\nodejs\npm.cmd` si PowerShell da error de Execution Policy.

---

## Arquitectura

```
src/
├── engine/          # Motor isométrico (sin React)
│   ├── habbo.ts     #   Render de suelo, paredes, avatares, sombras
│   ├── props.ts     #   Catálogo y render de muebles
│   ├── iso.ts       #   Proyección 2:1, utilidades de dibujo
│   ├── roomSpecs.ts #   Definición de las 10 salas
│   ├── building.ts  #   Escena estática para el welcome
│   └── furniture.ts #   Muebles predefinidos
├── components/      # React
│   ├── GameCanvas.tsx  #  Motor principal, render loop, input, colisiones, A*
│   ├── Hud.tsx         #  Barra lateral derecha
│   ├── Panels.tsx      #  Todos los paneles (Camila, tareas, editor, etc.)
│   ├── Overlays.tsx    #  Toast, DPad, TopBar, ChatBar
│   ├── Welcome.tsx     #  Pantalla de entrada
│   └── Portrait.tsx    #  Avatar del usuario
├── state/
│   ├── store.ts       #  Estado global + persistencia localStorage
│   ├── worldBus.ts    #  Eventos entre componentes (travel, chat)
│   └── live.ts        #  Polling del puente de agentes
├── data/
│   ├── content.ts     #  Agentes, briefs, tareas, mensajes, calendario
│   └── catalog.ts     #  Catálogo de muebles, presets de suelo/pared
├── styles.css        #  Todo el CSS (un solo archivo)
└── types.ts          #  Interfaces TypeScript
```

---

## Reglas de diseño

Lee `DESIGN.md` para el sistema completo. Resumen:

1. **Colores**: usar tokens de `:root`. No hardcodear colores nuevos.
2. **Bordes**: contenedores → `2px solid #061021`. Botones → bisel.
3. **Tipografía**: `Press Start 2P` solo para display, `VT323` para cuerpo.
4. **Pixel art**: `image-rendering: pixelated` en canvas. Sin antialias.
5. **Responsive**: breakpoints en 1180px, 900px, 420px.

---

## Cómo agregar un mueble nuevo

1. Añadir al `PROP_CATALOG` en `src/data/catalog.ts`:
   ```ts
   { id: "miMueble", label: "Mi Mueble", w: 2, d: 2, solid: true }
   ```
2. Añadir render en `src/engine/props.ts` → `paintProp`:
   ```ts
   case "miMueble": {
     // dibujar con polígonos isométricos
     break;
   }
   ```
3. Si es interactivo: añadir a `propAction` y `INTERACT_LABEL`.

---

## Cómo agregar una sala nueva

1. Definir en `src/engine/roomSpecs.ts`:
   ```ts
   {
     id: "miSala",
     name: "Mi Sala",
     floor: 0,
     w: 12, h: 8,
     floorPaint: { base: "#b08a5e", a: "#e7d7b8", b: "#d6c1a0", line: "#c2a982", trim: "#8a6a4a" },
     walls: { left: "#e3d2b4", right: "#f2e3c9", stripe: "#d9c5a3", trim: "#f8efdd", base: "#7d5232" },
     spawn: { x: 6, y: 4 },
     props: [ /* array de props */ ],
     decor: [ /* decoración de pared */ ],
     lights: [ /* luces ambientales */ ],
     accent: "#6fe3ff",
     short: "MI"
   }
   ```
2. Añadir a `ROOMS` en `src/data/content.ts`.
3. Si tiene agentes: definir `agentSpots` con posiciones.

---

## Cómo agregar un agente nuevo

1. Añadir en `AGENTS` de `src/data/content.ts`:
   ```ts
   {
     id: "miAgente",
     name: "Mi Agente",
     role: "Copy",
     color: "#6fe3ff",
     bio: "Descripción...",
     skill: "Especialidad...",
     shirt: "#3f8ed4",
     pants: "#2b3245",
     hair: "#33251f",
     skin: "#f2c9a0",
     shoes: "#1d2433",
     accent: "#6fe3ff"
   }
   ```
2. Añadir spot en `agentSpots` de la sala correspondiente.

---

## Cómo conectar un agente real (puente)

```bash
# Arrancar puente
npm run bridge

# Reportar estado desde cualquier IA
curl "http://localhost:5181/api/report?agent=Gemini&role=Copy&state=working&task=Escribiendo"

# O con POST
curl -X POST http://localhost:5181/api/report \
  -H "Content-Type: application/json" \
  -d '{"agent":"GPT","role":"Imagen","state":"thinking","task":"Generando ideas"}'
```

Los agentes vivos aparecen en el **piso 4** (Agentes IA).
Ver `README.md` sección 2 para más detalles.

---

## Qué es demo y qué es real

| Componente | Estado |
| --- | --- |
| Escenario, render, movimiento | ✅ Real |
| Paneles, editor, chat, localStorage | ✅ Real |
| Puente HTTP de agentes | ✅ Real |
| Mensajero, delegación, Camila | ⚠️ Simulado |
| Hermes, Supabase, APIs externas | ❌ No conectado |

**No simular integraciones inexistentes.** Si algo es demo, decirlo.

---

## Git

- Rama principal: `master`
- Commits: conventional commits (`feat:`, `fix:`, `chore:`, `docs:`)
- Push a `master` → auto-deploy a GitHub Pages
- No commitear `node_modules/`, `dist/`, `*.log`

---

## Problemas comunes

| Problema | Solución |
| --- | --- |
| `npm.ps1 Execution Policy` | Usar `C:\Program Files\nodejs\npm.cmd` |
| Avatar atascado | El A* está en `GameCanvas.tsx` → `findPath` |
| Agente no aparece | Verificar puente corriendo y presencia ≤ 300s |
| Canvas borroso | Verificar `imageSmoothingEnabled = false` |
| Build falla | `npx tsc --noEmit` para ver errores |

---

## Recursos

- **Diseño**: `DESIGN.md`
- **README**: `README.md`
- **Prompt de agentes**: `AGENT_PROMPT.md`
- **Tool schema**: `agent-tool.json`
