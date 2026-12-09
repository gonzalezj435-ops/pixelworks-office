# PixelWorks · Sistema de Diseño UX/UI

Guía completa para diseñar y construir dentro de la oficina. Cualquier IA o
persona que toque este proyecto debe seguirla.

---

## 1. Identidad

| Aspecto | Valor |
| --- | --- |
| Nombre | PixelWorks — Agencia de IA Creativa |
| Temática | Oficina virtual isométrica estilo **Habbo Hotel** |
| Sensación | Pixel art cálido, retro, juguetón pero profesional |
| Tono | Directo, cercano, sin jerga corporativa |

---

## 2. Paleta de colores

### 2.1 Tokens base (definidos en `:root` de `styles.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#070b12` | Fondo general de la app |
| `--bg-2` | `#0a111c` | Fondo secundario |
| `--panel` | `#0d1522` | Fondos de panel oscuro |
| `--panel-2` | `#111c2c` | Superficie elevada |
| `--line` | `#1e2e44` | Bordes sutiles |
| `--line-2` | `#2b405c` | Bordes con más contraste |
| `--ink` | `#dbe8f5` | Texto principal |
| `--muted` | `#8398b0` | Texto secundario |
| `--cyan` | `#6fe3ff` | Acento primario (acciones, foco) |
| `--gold` | `#f0c24b` | Acento de lujo/dorado (títulos, CTA) |
| `--green` | `#4fc27a` | Éxito, online, aprobado |
| `--red` | `#e8655d` | Peligro, error, rechazado |
| `--purple` | `#b58cf0` | Pensando, misterio |
| `--orange` | `#e8784b` | Advertencia, badges |

### 2.2 Paleta Habbo (skin añadida al final de `styles.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--hb-frame` | `#060f1c` | Marco exterior de ventanas |
| `--hb-navy` | `#0b1a2e` | Fondo de panel oscuro |
| `--hb-blue-hi` | `#4f97dd` | Borde superior de barras de título |
| `--hb-blue` | `#22629f` | Barra de título (centro) |
| `--hb-blue-lo` | `#143f6d` | Barra de título (inferior) |
| `--hb-gold` | `#ffd469` | Acento dorado, botones de acción |
| `--hb-cream` | `#f6ecd2` | Texto cálido sobre azul |
| `--hb-bevel-hi` | `rgba(255,255,255,.28)` | Brillo superior de bisel |
| `--hb-bevel-lo` | `rgba(0,0,0,.48)` | Sombra inferior de bisel |

### 2.3 Colores de estado (agentes, tareas)

| Estado | Color | Uso |
| --- | --- | --- |
| `working` | `--cyan` | Trabajando |
| `thinking` | `--purple` | Pensando |
| `meeting` | `--gold` | En reunión |
| `waiting` | `--muted` | Esperando instrucciones |
| `approval` | `--orange` | Necesita aprobación |
| `done` | `--green` | Tarea completada |
| `error` | `--red` | Error |

---

## 3. Tipografía

| Rol | Fuente | Tamaño | Uso |
| --- | --- | --- | --- |
| Display | `Press Start 2P` | 9–38px | Títulos, marcas, botones CTA |
| Cuerpo | `VT323` | 16–18px | Texto general, párrafos |
| Números | `VT323` | 14–20px | Contadores, métricas |

- **Nunca** usar `Press Start 2P` en párrafos largos (ilegible).
- Espaciado entre letras: `letter-spacing: 0.5–3px` para display.
- Sombras de texto pixel: `text-shadow: 2px 2px 0 #0a2a3d`.

---

## 4. Layout

### 4.1 Estructura general

```
.office (flex row, 100vh)
├── .world-col (flex 1)
│   ├── .topbar (54px)
│   └── .world-wrap
│       └── .world-frame
│           ├── canvas.game-canvas (960×600, pixelated)
│           ├── .room-plaque (nombre de sala)
│           ├── .floor-rail (izquierda, pisos)
│           └── .chatbar (abajo, chat estilo Habbo)
├── .hud (306px, derecha)
├── .panel (400px, overlay)
└── .dpad (móvil)
```

### 4.2 Breakpoints

| Ancho | Comportamiento |
| --- | --- |
| `> 1180px` | Todo visible, HUD lateral derecho |
| `900–1180px` | Oculta `.welcome-side` |
| `< 900px` | HUD pasa abajo (84px), rail y tip ocultos, panel full-width |
| `< 420px` | Grid de agentes 1 columna |

---

## 5. Componentes

### 5.1 Ventana de panel (`.panel`)

- Borde exterior: `3px solid #060f21`
- Interior: `box-shadow: inset 0 0 0 2px #2a5c8f` (azul) + `inset 0 0 0 3px rgba(255,212,105,.22)` (dorado)
- **Barra de título**: gradiente azul con brillo superior
- Botón cerrar: cuadrado rojo con bisel

### 5.2 Botones (`.btn`)

| Variante | Gradiente | Uso |
| --- | --- | --- |
| default | `#1d3a5b → #122840` | Acciones secundarias |
| `.primary` | `#3f8ed4 → #1d6099` | Acción principal |
| `.ok` | `#4bb37a → #237952` | Aprobar, confirmar |
| `.bad` / `.danger` | `#d2665c → #8f3229` | Rechazar, eliminar |

Todos los botones:
- Borde `2px solid #061021`
- Bisel: `inset 1px 1px 0 rgba(255,255,255,.18)` + `inset -1px -2px 0 rgba(0,0,0,.42)`
- Hover: brillo +20%, `translateY(-1px)`
- Active: `translateY(1px)` + sombra interna

### 5.3 Navegación lateral (`.nav-btn`)

- Default: gradiente `#14283f → #0d1b2d`, borde `2px #061021`
- Activo: gradiente `#2f74b8 → #174a7f` + barra dorada a la izquierda
- Hover: `translateX(1px)`, brillo
- Badge: gradiente `#ffa06b → #d9662d` (naranja)

### 5.4 Filas de lista (`.agent-card`, `.room-row`, `.msg-row`, etc.)

- Borde: `2px solid #061021`
- Fondo: gradiente `#102338 → #0b1a2b`
- Hover: `#16324f → #0e2136`
- Seleccionado/Activo: gradiente `#2b6198 → #173f68` + glow

### 5.5 Chat barra (`.chatbar`)

- Posición: absoluta, `left:12px; bottom:10px` dentro de `.world-frame`
- Fondo: `rgba(6,15,28,.86)` con bisel
- Borde: `2px solid #061021`
- Foco: borde `#3f83c2` + glow
- Botón enviar: dorado (`#ffd469 → #c9992f`)

### 5.6 Rail de pisos (`.floor-rail`)

- Fondo: gradiente `#22405f → #0c1b2d`
- Borde: `2px solid #061021`
- Botón inactivo: `#2b4c6f → #162e48`
- Botón activo: dorado `#f0c45c → #b8862c`

### 5.7 Inputs

- Borde: `2px solid #061021`
- Fondo: `#081624`
- Sombra interna: `inset 1px 2px 0 rgba(0,0,0,.45)`
- Foco: borde `#3f83c2` + glow `rgba(79,151,221,.25)`

---

## 6. Estilo isométrico (motor canvas)

### 6.1 Rejilla

- Relación **2:1** (32×16 px por baldosa)
- Canvas interno: `960×600`, escalado con `image-rendering: pixelated`
- Proyección: `screenToWorld` / `P(v, x, y)` en `habbo.ts`

### 6.2 Suelo

- Patrones: `tile` (bisel), `wood` (tablones), `carpet` (mullido)
- Borde frontal: línea de `3px` + canto de `11px` (volumen de plataforma)
- Sombra de pared: `paintWallShadow` con `alpha 0.17`

### 6.3 Paredes

- Zócalo de madera: `26px` alto
- Cornisa superior: `7px`
- Grosor visto desde arriba: `6px`

### 6.4 Avatares

- Estilo Habbo: piernas, torso, brazos, cabeza, ojos con parpadeo
- 4 variantes de peinado (corto, melena, moño, gorra)
- Animación de caminar: 4 frames con balanceo
- Sometido: `drawHabboSit` con `lift` por mueble

### 6.5 Muebles (`props.ts`)

- Cada prop tiene: `kind`, `x`, `y`, `w`, `d`, `rot`, bbox, depth
- Interactivos: `sofa`, `chair`, `office`, `stool`, `bench`, `watercooler`, `lamp`
- Acciones: `sit`, `drink`, `toggle` (encender/apagar)

---

## 7. Accesibilidad

- `aria-label` en todos los botones interactivos
- `role="dialog"` + `aria-label` en paneles
- Contraste mínimo: texto `#dbe8f5` sobre `#0d1522` → ratio > 7:1
- `prefers-reduced-motion`: desactiva animaciones y transiciones
- Teclado: WASD/flechas (movimiento), `E` (interactuar), `P` (pisos), `Esc` (cerrar)

---

## 8. Rendimiento

- Escenario renderizado una vez en canvas offscreen (cacheado)
- Props y avatares redibujados cada frame con orden por profundidad
- `imageSmoothingEnabled = false` (pixel art nítido)
- Polling del puente: 2.5s (no excesivo)
- Presencia de agentes: `online ≤ 300s`, `asleep ≤ 1800s`

---

## 9. Demo vs Real

| Componente | Estado |
| --- | --- |
| Escenario, muebles, avatares | ✅ Real (código) |
| Movimiento, colisiones, A* | ✅ Real |
| Paneles, editor, chat | ✅ Real (localStorage) |
| Agentes en piso 4 (puente) | ✅ Real (HTTP bridge) |
| Mensajero, delegación, Camila | ⚠️ Simulado (local) |
| Hermes, Supabase, APIs externas | ❌ No conectado |
| Postulaciones / Chrome | ❌ No conectado |

---

## 10. Convenciones de código

- **Archivos**: `PascalCase.tsx` para componentes, `camelCase.ts` para lógica
- **Estilos**: un solo `styles.css`, secciones con `/* ===== NOMBRE ===== */`
- **Estado**: `store.ts` con `useUI()` de Zustand-like
- **Tipos**: `types.ts` centraliza interfaces
- **Engine**: `engine/` aislado, sin dependencias de React
- **Commits**: conventional commits (`feat:`, `fix:`, `chore:`)

---

## 11. Checklist para nuevos elementos visuales

- [ ] ¿Usa tokens de color existentes? (no colores hardcodeados nuevos)
- [ ] ¿Tiene borde `2px #061021` si es un contenedor?
- [ ] ¿Tiene bisel si es un botón/elemento interactivo?
- [ ] ¿Respeta breakpoints (900px, 420px)?
- [ ] ¿Funciona con `prefers-reduced-motion`?
- [ ] ¿Tiene `aria-label` si es interactivo?
- [ ] ¿Se ve bien en canvas pixelated (sin antialias)?
