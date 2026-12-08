import {
  BASE_Y,
  BX,
  BW,
  DEPTH,
  DXF,
  DYF,
  FLOORS,
  INK,
  KX,
  KY,
  ROOF_Y,
  ROOM_W,
  darken,
  drawPerson,
  label,
  lighten,
  line,
  mix,
  poly,
  r,
  stroke,
  type Ctx
} from "./iso";
import { drawRoomContents, drawShell, PALETTES, wallItem, type RoomPaint } from "./rooms";

export interface PlacedRoom {
  id: string;
  name: string;
  short: string;
  floor: number;
  col: number;
  icon: string;
  accent: string;
  x: number;
  w: number;
  y0: number;
  y1: number;
  floorY: number;
  wallX: number;
  wallY: number;
  wallW: number;
  wallH: number;
}

const ROOM_DATA: { id: string; name: string; short: string; floor: number; col: number; icon: string; accent: string }[] = [
  { id: "recepcion", name: "Recepción", short: "Lobby", floor: 0, col: 0, icon: "home", accent: "#e8b04b" },
  { id: "aprobaciones", name: "Aprobaciones", short: "Aprobaciones", floor: 1, col: 0, icon: "check", accent: "#4fc27a" },
  { id: "informes", name: "Informes", short: "Informes", floor: 1, col: 1, icon: "chart", accent: "#4aa3e8" },
  { id: "produccion", name: "Producción", short: "Producción", floor: 1, col: 2, icon: "brush", accent: "#d96bb1" },
  { id: "inmobiliaria", name: "Cliente: Inmobiliaria", short: "Inmobiliaria", floor: 2, col: 0, icon: "house", accent: "#e8a04b" },
  { id: "restaurante", name: "Cliente: Restaurante", short: "Restaurante", floor: 2, col: 1, icon: "food", accent: "#e86a4b" },
  { id: "tienda", name: "Cliente: Tienda Tech", short: "Tienda Tech", floor: 2, col: 2, icon: "game", accent: "#8b6cf0" },
  { id: "direccion", name: "Dirección", short: "Dirección", floor: 3, col: 0, icon: "crown", accent: "#f0c24b" },
  { id: "agentes", name: "Sala de Agentes IA", short: "Agentes IA", floor: 3, col: 1, icon: "robot", accent: "#4ad6c2" },
  { id: "reuniones", name: "Sala de Reuniones", short: "Reuniones", floor: 3, col: 2, icon: "people", accent: "#b58cf0" }
];

export const PLACED: PlacedRoom[] = ROOM_DATA.map((d) => {
  const band = FLOORS[d.floor];
  const ground = d.floor === 0;
  const x = ground ? BX : BX + d.col * ROOM_W;
  const w = ground ? BW : ROOM_W;
  const floorY = band.y1 - 4;
  const wallY = band.y0 + 5;
  return {
    ...d,
    x,
    w,
    y0: band.y0,
    y1: band.y1,
    floorY,
    wallX: x + DXF,
    wallY,
    wallW: w,
    wallH: floorY - DYF - wallY
  };
});

export function roomById(id: string): PlacedRoom | undefined {
  return PLACED.find((r) => r.id === id);
}

export function roomsOnFloor(floor: number) {
  return PLACED.filter((r) => r.floor === floor);
}

export function roomPoint(id: string, u: number, v: number) {
  const rm = roomById(id);
  if (!rm) return { x: 0, y: 0 };
  return { x: rm.x + u + v * KX, y: rm.floorY - v * KY };
}

/* ==================== iconos de cartel ==================== */
function signIcon(ctx: Ctx, kind: string, x: number, y: number, s: number, c: string) {
  const u = s / 9;
  const px = (a: number, b: number, w: number, h: number) =>
    r(ctx, x + a * u, y + b * u, w * u, h * u, c);
  switch (kind) {
    case "house":
    case "home":
      poly(ctx, [[x - u, y + 4 * u], [x + 4.5 * u, y], [x + 10 * u, y + 4 * u]], c);
      px(1.5, 4, 6, 5);
      px(3.5, 6, 2, 3);
      break;
    case "check":
      px(1, 4, 1.5, 2);
      px(2.5, 6, 1.5, 2);
      px(4, 3, 1.5, 1.5);
      px(5.5, 1.5, 1.5, 2);
      px(7, 0.5, 1.5, 1.5);
      break;
    case "chart":
      px(0.5, 5, 1.6, 4);
      px(3, 3, 1.6, 6);
      px(5.5, 1, 1.6, 8);
      px(8, 4, 1.2, 5);
      break;
    case "brush":
      px(3, 1, 3, 5);
      px(3, 6, 3, 2);
      px(4, 0, 1, 1);
      break;
    case "food":
      r(ctx, x, y + 3 * u, 9 * u, 1.2 * u, c);
      r(ctx, x + 1.5 * u, y + 1 * u, 6 * u, 1.4 * u, c);
      break;
    case "game":
      r(ctx, x, y + 2 * u, 9 * u, 4.5 * u, c);
      r(ctx, x + 1.5 * u, y + 3.5 * u, 1.5 * u, 1.5 * u, "#1d2433");
      r(ctx, x + 6 * u, y + 3.5 * u, 1.5 * u, 1.5 * u, "#1d2433");
      break;
    case "crown":
      poly(ctx, [[x, y + 6 * u], [x + 1.5 * u, y + 2 * u], [x + 4.5 * u, y + 5 * u], [x + 7 * u, y + 2 * u], [x + 8.5 * u, y + 6 * u]], c);
      r(ctx, x, y + 6 * u, 8.5 * u, 1.5 * u, c);
      break;
    case "robot":
      r(ctx, x + 1 * u, y + 2 * u, 7 * u, 5.5 * u, c);
      r(ctx, x + 2.5 * u, y + 3.5 * u, 1.5 * u, 1.5 * u, "#1d2433");
      r(ctx, x + 5 * u, y + 3.5 * u, 1.5 * u, 1.5 * u, "#1d2433");
      r(ctx, x + 4 * u, y + 3 * u, 1 * u, 3 * u, "#1d2433");
      break;
    case "people":
      r(ctx, x + 1 * u, y + 1.5 * u, 2.5 * u, 2.5 * u, c);
      r(ctx, x + 5.5 * u, y + 1.5 * u, 2.5 * u, 2.5 * u, c);
      r(ctx, x, y + 4.5 * u, 4.5 * u, 3.5 * u, c);
      r(ctx, x + 4.5 * u, y + 4.5 * u, 4.5 * u, 3.5 * u, c);
      break;
    default:
      r(ctx, x, y, 8 * u, 8 * u, c);
  }
}

function drawSign(ctx: Ctx, rm: PlacedRoom) {
  const w = Math.min(rm.w - 10, 16 + rm.name.length * 5.6);
  const x = rm.x + 5;
  const y = rm.y0 + 3;
  r(ctx, x, y + 13, w + 2, 2, "rgba(10,12,18,.35)");
  r(ctx, x, y, w + 2, 14, "#0d1119");
  r(ctx, x + 1, y + 1, w, 12, "#1d2433");
  r(ctx, x + 1, y + 11, w, 2, rm.accent);
  signIcon(ctx, rm.icon, x + 4, y + 4, 7, rm.accent);
  label(ctx, rm.name, x + 14, y + 10, {
    size: 11,
    color: "#ffffff",
    font: '"VT323", monospace'
  });
}

/* ==================== cielo y ciudad ==================== */
function sky(ctx: Ctx) {
  const bands = ["#5fb6e8", "#6fc2ee", "#82cdf3", "#96d8f7", "#a9e2fa"];
  bands.forEach((c, i) => r(ctx, 0, (i * 300) / 5, 960, 300 / 5 + 1, c));
  // sol
  const sx = 812;
  const sy = 74;
  r(ctx, sx - 18, sy - 6, 36, 12, "#ffe27a");
  r(ctx, sx - 6, sy - 18, 12, 36, "#ffe27a");
  r(ctx, sx - 13, sy - 13, 26, 26, "#ffd34e");
  r(ctx, sx - 10, sy - 10, 20, 20, "#ffe9a0");
  // nubes
  const cloud = (x: number, y: number, s: number) => {
    r(ctx, x, y, 22 * s, 6 * s, "#ffffff");
    r(ctx, x + 4 * s, y - 4 * s, 12 * s, 5 * s, "#ffffff");
    r(ctx, x + 14 * s, y - 2 * s, 10 * s, 4 * s, "#ffffff");
    r(ctx, x + 2 * s, y + 5 * s, 20 * s, 2 * s, "#dceefa");
  };
  cloud(90, 66, 1.2);
  cloud(300, 44, 1);
  cloud(560, 70, 0.9);
  cloud(700, 40, 1.1);
}

function skyline(ctx: Ctx) {
  const base = 140;
  const blds = [
    { x: 0, w: 46, h: 54, c: "#7fa9c4" },
    { x: 44, w: 38, h: 40, c: "#6f9ab8" },
    { x: 78, w: 30, h: 66, c: "#8bb6cf" },
    { x: 108, w: 40, h: 34, c: "#6f9ab8" },
    { x: 640, w: 44, h: 60, c: "#7fa9c4" },
    { x: 680, w: 34, h: 42, c: "#8bb6cf" },
    { x: 712, w: 46, h: 70, c: "#6f9ab8" },
    { x: 756, w: 36, h: 48, c: "#7fa9c4" },
    { x: 790, w: 50, h: 64, c: "#8bb6cf" },
    { x: 838, w: 40, h: 38, c: "#6f9ab8" },
    { x: 876, w: 52, h: 58, c: "#7fa9c4" }
  ];
  blds.forEach((b) => {
    r(ctx, b.x, base - b.h, b.w, b.h + 6, b.c);
    r(ctx, b.x, base - b.h, b.w, 2, lighten(b.c, 0.2));
    for (let wy = base - b.h + 6; wy < base - 6; wy += 8) {
      for (let wx = b.x + 4; wx < b.x + b.w - 4; wx += 8) {
        if ((wx + wy) % 16 < 8) r(ctx, wx, wy, 4, 3, "rgba(255,255,255,.28)");
      }
    }
  });
  // árboles de fondo
  for (const tx of [52, 96, 180, 640, 700, 760, 820, 900]) {
    r(ctx, tx, base - 14, 3, 14, "#5d7c58");
    r(ctx, tx - 6, base - 26, 15, 14, "#4f8f5a");
    r(ctx, tx - 2, base - 32, 9, 8, "#5aa867");
  }
}

/* ==================== exterior ==================== */
function tree(ctx: Ctx, x: number, y: number, s = 1) {
  r(ctx, x - 3 * s, y - 34 * s, 6 * s, 34 * s, "#6b4a2a");
  r(ctx, x - 14 * s, y - 52 * s, 28 * s, 18 * s, "#2f7d4a");
  r(ctx, x - 18 * s, y - 44 * s, 36 * s, 14 * s, "#3a9457");
  r(ctx, x - 10 * s, y - 58 * s, 20 * s, 12 * s, "#45a864");
  r(ctx, x - 6 * s, y - 62 * s, 12 * s, 8 * s, "#56bd76");
  r(ctx, x - 12 * s, y - 48 * s, 8 * s, 5 * s, "#56bd76");
  r(ctx, x + 6 * s, y - 46 * s, 8 * s, 5 * s, "#2a6b40");
}

function bush(ctx: Ctx, x: number, y: number, s = 1) {
  r(ctx, x - 9 * s, y - 8 * s, 18 * s, 8 * s, "#3a9457");
  r(ctx, x - 6 * s, y - 12 * s, 12 * s, 6 * s, "#45a864");
  r(ctx, x - 2 * s, y - 14 * s, 6 * s, 4 * s, "#56bd76");
}

function street(ctx: Ctx) {
  // acera
  r(ctx, 0, BASE_Y, 960, 42, "#cfc6b4");
  r(ctx, 0, BASE_Y, 960, 2, "#e4dccb");
  for (let x = 0; x < 960; x += 32) line(ctx, x, BASE_Y + 2, x, BASE_Y + 42, "#bdb3a0");
  line(ctx, 0, BASE_Y + 22, 960, BASE_Y + 22, "#bdb3a0");
  // bordillo
  r(ctx, 0, BASE_Y + 42, 960, 4, "#8d8676");
  // calzada
  r(ctx, 0, BASE_Y + 46, 960, 84, "#434956");
  r(ctx, 0, BASE_Y + 46, 960, 2, "#5a6270");
  for (let x = 10; x < 960; x += 46) r(ctx, x, BASE_Y + 88, 26, 3, "#d8c46a");
  r(ctx, 0, 600 - 10, 960, 10, "#2f3440");

  // plaza de entrada
  r(ctx, 290, BASE_Y + 1, 200, 34, "#ddd3bf");
  for (let x = 290; x < 490; x += 20) line(ctx, x, BASE_Y + 1, x, BASE_Y + 35, "#c9bea8");
  line(ctx, 290, BASE_Y + 18, 490, BASE_Y + 18, "#c9bea8");
  // alfombra hacia la calle
  r(ctx, 372, BASE_Y + 1, 46, 34, "#a8342f");
  r(ctx, 376, BASE_Y + 1, 38, 34, "#c2453c");
  // escalones
  r(ctx, 356, BASE_Y + 34, 78, 5, "#c9b48f");
  r(ctx, 360, BASE_Y + 39, 70, 4, "#b8a27c");
  r(ctx, 364, BASE_Y + 43, 62, 3, "#a89068");

  // bordes de jardín
  r(ctx, 0, BASE_Y, 960, 2, "#7fa877");
}

function monument(ctx: Ctx) {
  const x = 118;
  const y = 486;
  r(ctx, x - 4, y + 54, 140, 4, "rgba(20,16,24,.25)");
  r(ctx, x, y, 132, 56, "#2a3346");
  r(ctx, x + 3, y + 3, 126, 50, "#1d2433");
  r(ctx, x + 3, y + 3, 126, 2, "#3d4a66");
  // logo
  r(ctx, x + 10, y + 16, 20, 20, "#6fe3ff");
  r(ctx, x + 14, y + 20, 12, 12, "#1d2433");
  r(ctx, x + 15, y + 15, 5, 3, "#6fe3ff");
  r(ctx, x + 22, y + 15, 5, 3, "#6fe3ff");
  label(ctx, "PixelWorks", x + 38, y + 27, { size: 11, color: "#ffffff", font: '"Press Start 2P", monospace' });
  label(ctx, "Agencia de IA Creativa", x + 38, y + 38, { size: 10, color: "#8fd8f0" });
  label(ctx, "Innovación · Estrategia · Resultados", x + 12, y + 48, { size: 9, color: "#8fa0b8" });
  // postes
  r(ctx, x - 10, y, 10, 56, "#3d4a66");
  r(ctx, x - 11, y - 2, 12, 4, "#4f5f80");
}

function fountain(ctx: Ctx) {
  const x = 46;
  const y = 512;
  r(ctx, x - 2, y + 28, 96, 6, "rgba(20,16,24,.2)");
  r(ctx, x, y + 14, 88, 16, "#b8b0a0");
  r(ctx, x + 4, y + 10, 80, 8, "#8fa3b0");
  r(ctx, x + 8, y + 6, 72, 8, "#6fc2ee");
  r(ctx, x + 10, y + 7, 68, 3, "#a9e2fa");
  r(ctx, x + 34, y - 10, 16, 18, "#b8b0a0");
  r(ctx, x + 36, y - 8, 12, 14, "#a9e2fa");
  r(ctx, x + 26, y - 16, 32, 7, "#d8d0c0");
  r(ctx, x + 30, y - 14, 24, 4, "#6fc2ee");
  r(ctx, x + 40, y - 20, 4, 5, "#a9e2fa");
  r(ctx, x + 34, y - 26, 3, 6, "rgba(169,226,250,.8)");
  r(ctx, x + 46, y - 25, 3, 5, "rgba(169,226,250,.8)");
  label(ctx, "", 0, 0, {});
}

function taxi(ctx: Ctx, x: number, y: number) {
  r(ctx, x, y + 16, 104, 4, "rgba(20,16,24,.28)");
  r(ctx, x, y, 104, 20, "#e8b830");
  r(ctx, x + 6, y - 12, 34, 14, "#e8b830");
  r(ctx, x + 10, y - 10, 26, 9, "#9fd8ee");
  r(ctx, x + 8, y + 2, 88, 7, "#f0c94a");
  r(ctx, x + 44, y - 12, 40, 12, "#e8b830");
  r(ctx, x + 48, y - 10, 32, 8, "#9fd8ee");
  r(ctx, x + 2, y + 14, 100, 4, "#c9a02a");
  // ruedas
  r(ctx, x + 12, y + 18, 16, 10, "#2a2a30");
  r(ctx, x + 16, y + 20, 8, 6, "#5a5f68");
  r(ctx, x + 76, y + 18, 16, 10, "#2a2a30");
  r(ctx, x + 80, y + 20, 8, 6, "#5a5f68");
  // luz
  r(ctx, x + 100, y + 4, 4, 4, "#fff2b0");
  r(ctx, x, y + 4, 3, 4, "#e05a4a");
  // cartel
  r(ctx, x + 40, y - 16, 20, 4, "#2a2a30");
  label(ctx, "TAXI", x + 50, y - 13, { size: 8, color: "#ffd166", align: "center" });
}

function bollard(ctx: Ctx, x: number, y: number) {
  r(ctx, x - 2, y - 14, 4, 14, "#c9a227");
  r(ctx, x - 3, y - 16, 6, 3, "#e0b52f");
  r(ctx, x - 3, y, 6, 2, "#8d7a1e");
}

/* ==================== edificio ==================== */
function buildingBacking(ctx: Ctx) {
  // masa del edificio
  poly(
    ctx,
    [
      [BX, BASE_Y],
      [BX, ROOF_Y],
      [BX + BW, ROOF_Y],
      [BX + BW + DXF, ROOF_Y - DYF],
      [BX + BW + DXF, BASE_Y - DYF],
      [BX + BW, BASE_Y]
    ],
    "#1a2030"
  );
  // fachada lateral derecha (detrás del ascensor)
  for (let f = 0; f < 4; f++) {
    const b = FLOORS[f];
    poly(
      ctx,
      [
        [BX + BW, b.y1 - 4],
        [BX + BW, b.y0 + 4],
        [BX + BW + DXF, b.y0 + 4 - DYF],
        [BX + BW + DXF, b.y1 - 4 - DYF]
      ],
      "#2b3852"
    );
    poly(
      ctx,
      [
        [BX + BW + 6, b.y1 - 8],
        [BX + BW + 6, b.y0 + 10],
        [BX + BW + DXF - 6, b.y0 + 10 - DYF + 3],
        [BX + BW + DXF - 6, b.y1 - 8 - DYF + 3]
      ],
      "#3f6f92"
    );
  }
  // columnas estructurales
  for (let i = 0; i <= 3; i++) {
    const x = BX + i * ROOM_W;
    if (i < 3) r(ctx, x - 2, ROOF_Y, 4, BASE_Y - ROOF_Y, "#2a3245");
  }
}

export function drawElevatorCar(ctx: Ctx, floor: number) {
  const x = BX + BW;
  const b = FLOORS[Math.max(0, Math.min(3, floor))];
  const carY = b.y1 - 44;
  const cx = x + 18;
  const cy = carY;
  // halo
  r(ctx, cx - 4, cy - 4, 34, 38, "rgba(120,220,255,.10)");
  r(ctx, cx, cy, 26, 30, "rgba(20,30,45,.9)");
  r(ctx, cx + 2, cy + 2, 22, 26, "#6fc2ee");
  r(ctx, cx + 3, cy + 3, 20, 24, "#a9e2fa");
  r(ctx, cx + 13, cy + 4, 2, 22, "#5fa8cc");
  // pasajero reflejado
  r(ctx, cx + 7, cy + 14, 6, 6, "rgba(30,60,80,.45)");
  r(ctx, cx + 8, cy + 20, 4, 6, "rgba(30,60,80,.35)");
}

function elevator(ctx: Ctx, carY: number, drawCar = false) {
  const x = BX + BW;
  // marco de cristal
  for (let f = 0; f < 4; f++) {
    const b = FLOORS[f];
    poly(
      ctx,
      [
        [x + 2, b.y1 - 6],
        [x + 2, b.y0 + 8],
        [x + DXF - 2, b.y0 + 8 - DYF + 2],
        [x + DXF - 2, b.y1 - 6 - DYF + 2]
      ],
      "rgba(120,200,235,.35)"
    );
    line(ctx, x + 2, b.y0 + 8, x + DXF - 2, b.y0 + 8 - DYF + 2, "rgba(200,240,255,.55)");
    line(ctx, x + 2, b.y1 - 6, x + DXF - 2, b.y1 - 6 - DYF + 2, "rgba(200,240,255,.55)");
  }
  // montantes
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    const bx = x + DXF * t;
    line(ctx, bx, ROOF_Y - DYF * t + 6, bx, BASE_Y - DYF * t - 4, "rgba(30,50,70,.55)");
  }
  // cabina (opcional: se dibuja dinámicamente encima)
  if (drawCar) {
    const cy = Math.max(ROOF_Y + 10, Math.min(BASE_Y - 40, carY));
    const cx = x + 18;
    r(ctx, cx, cy, 26, 30, "rgba(20,30,45,.85)");
    r(ctx, cx + 2, cy + 2, 22, 26, "#6fc2ee");
    r(ctx, cx + 4, cy + 4, 18, 22, "#a9e2fa");
    r(ctx, cx + 14, cy + 6, 2, 22, "#5fa8cc");
  }
  // guía
  r(ctx, x + 2, ROOF_Y + 4, 3, BASE_Y - ROOF_Y - 8, "#2b3852");
}

function roof(ctx: Ctx) {
  // losa de techo
  poly(
    ctx,
    [
      [BX, ROOF_Y],
      [BX + BW, ROOF_Y],
      [BX + BW + DXF, ROOF_Y - DYF],
      [BX + DXF, ROOF_Y - DYF]
    ],
    "#39435a"
  );
  poly(
    ctx,
    [
      [BX, ROOF_Y],
      [BX + BW, ROOF_Y],
      [BX + BW, ROOF_Y + 6],
      [BX, ROOF_Y + 6]
    ],
    "#4a5570"
  );
  poly(
    ctx,
    [
      [BX + BW, ROOF_Y],
      [BX + BW + DXF, ROOF_Y - DYF],
      [BX + BW + DXF, ROOF_Y - DYF + 6],
      [BX + BW, ROOF_Y + 6]
    ],
    "#2f3850"
  );
  // equipos
  const ac = (ux: number, v: number) => {
    const x = BX + ux + v * KX;
    const y = ROOF_Y - v * KY;
    r(ctx, x, y - 14, 22, 12, "#5a6478");
    r(ctx, x + 2, y - 12, 18, 8, "#6d7890");
    r(ctx, x + 4, y - 10, 4, 4, "#48526a");
    r(ctx, x + 12, y - 10, 4, 4, "#48526a");
    r(ctx, x, y - 2, 22, 2, "#3a4256");
  };
  ac(40, 18);
  ac(300, 26);
  ac(470, 14);
  // antena
  r(ctx, BX + 520 + 20 * KX, ROOF_Y - 20 * KY - 46, 2, 46, "#8a94aa");
  r(ctx, BX + 512 + 20 * KX, ROOF_Y - 20 * KY - 44, 18, 2, "#8a94aa");
  r(ctx, BX + 518 + 20 * KX, ROOF_Y - 20 * KY - 38, 6, 2, "#8a94aa");
  // plantas de techo
  for (const [ux, v] of [[70, 8], [240, 10], [560, 10], [600, 30]]) {
    const x = BX + ux + v * KX;
    const y = ROOF_Y - v * KY;
    r(ctx, x, y - 8, 8, 8, "#b5651d");
    r(ctx, x - 2, y - 14, 12, 7, "#3a9457");
    r(ctx, x + 1, y - 17, 6, 4, "#56bd76");
  }
  // cartel de techo
  const sx = BX + 330;
  r(ctx, sx, ROOF_Y - 44, 132, 30, "#1d2433");
  r(ctx, sx + 2, ROOF_Y - 42, 128, 26, "#242c40");
  r(ctx, sx + 8, ROOF_Y - 36, 12, 12, "#6fe3ff");
  r(ctx, sx + 11, ROOF_Y - 33, 6, 6, "#242c40");
  label(ctx, "PixelWorks", sx + 26, ROOF_Y - 28, {
    size: 12,
    color: "#ffffff",
    font: '"Press Start 2P", monospace'
  });
  label(ctx, "AGENCIA DE IA CREATIVA", sx + 26, ROOF_Y - 20, { size: 8, color: "#8fd8f0" });
  r(ctx, sx + 60, ROOF_Y - 14, 4, 14, "#3d4a66");
  r(ctx, sx + 132, ROOF_Y - 14, 4, 14, "#3d4a66");
}

function floorDivider(ctx: Ctx, rm: PlacedRoom) {
  // viga entre pisos
  r(ctx, rm.x, rm.y1 - 4, rm.w, 4, "#2a3245");
  r(ctx, rm.x, rm.y1, rm.w, 2, "#4a5570");
}

/* ==================== escena completa ==================== */
export function drawStaticScene(ctx: Ctx) {
  ctx.imageSmoothingEnabled = false;

  sky(ctx);
  skyline(ctx);
  street(ctx);

  buildingBacking(ctx);
  roof(ctx);

  // pisos de arriba hacia abajo
  for (let f = 3; f >= 0; f--) {
    const rooms = PLACED.filter((rm) => rm.floor === f);
    for (const rm of rooms) {
      const R: RoomPaint = {
        ox: rm.x,
        oy: rm.floorY,
        w: rm.w,
        accent: rm.accent,
        id: rm.id,
        wallX: rm.wallX,
        wallY: rm.wallY,
        wallW: rm.wallW,
        wallH: rm.wallH
      };
      drawShell(ctx, R);
      drawRoomContents(ctx, R);
      // separador vertical entre salas
      if (rm.col > 0 || rm.id !== "recepcion") {
        r(ctx, rm.x - 2, rm.y0 + 4, 4, rm.floorY - rm.y0 - 4, "#2a3245");
        r(ctx, rm.x, rm.y0 + 4, 1, rm.floorY - rm.y0 - 4, "#4a5570");
      }
      floorDivider(ctx, rm);
      drawSign(ctx, rm);
    }
  }

  elevator(ctx, 0);
  monument(ctx);
  fountain(ctx);
  tree(ctx, 40, 556, 1.2);
  tree(ctx, 268, 540, 0.95);
  tree(ctx, 640, 534, 0.9);
  bush(ctx, 210, 506, 1);
  bush(ctx, 520, 504, 0.9);
  bush(ctx, 596, 508, 0.8);
  bollard(ctx, 330, 500);
  bollard(ctx, 452, 500);
  taxi(ctx, 240, 548);
}

export { label, darken, lighten, mix, stroke, INK, DEPTH };
