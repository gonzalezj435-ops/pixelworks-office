import {
  DXF,
  DYF,
  KX,
  KY,
  darken,
  lighten,
  line,
  mix,
  poly,
  r,
  type Ctx
} from "./iso";
import {
  books,
  chair,
  coffee,
  crate,
  desk,
  laptop,
  monitor,
  officeChair,
  papers,
  picture,
  plant,
  rug,
  shelf,
  sofa,
  table,
  wallChart,
  wallPanel,
  WOOD
} from "./furniture";

export interface RoomPaint {
  ox: number;
  oy: number;
  w: number;
  accent: string;
  id: string;
  wallX: number;
  wallY: number;
  wallW: number;
  wallH: number;
}

export interface Palette {
  wall: string;
  wallLow: string;
  floor: string;
  floor2: string;
  trim: string;
}

export const PALETTES: Record<string, Palette> = {
  recepcion: { wall: "#efe0c4", wallLow: "#d9c39c", floor: "#c99a63", floor2: "#bd8d57", trim: "#b08a5e" },
  aprobaciones: { wall: "#e6ecd6", wallLow: "#c9d4b1", floor: "#b9a07a", floor2: "#ac926c", trim: "#8d9a74" },
  informes: { wall: "#dbe8f2", wallLow: "#b8cfe0", floor: "#a8b6c4", floor2: "#9aa9b8", trim: "#7f93a6" },
  produccion: { wall: "#f2dbe6", wallLow: "#dcbccd", floor: "#c39a86", floor2: "#b78d79", trim: "#a87f6c" },
  inmobiliaria: { wall: "#e9e2cf", wallLow: "#cfc4a6", floor: "#bd9162", floor2: "#b08556", trim: "#94704a" },
  restaurante: { wall: "#f0d3b4", wallLow: "#d9b28d", floor: "#b2704a", floor2: "#a6643f", trim: "#8a4f30" },
  tienda: { wall: "#3a3550", wallLow: "#2c2840", floor: "#5b4a6e", floor2: "#514060", trim: "#8b6cf0" },
  direccion: { wall: "#e8dcc2", wallLow: "#cdbb96", floor: "#8f5f3c", floor2: "#835535", trim: "#6d452a" },
  agentes: { wall: "#d9e6e8", wallLow: "#b4cdd1", floor: "#8fa8ad", floor2: "#839ba0", trim: "#6f8a90" },
  reuniones: { wall: "#e2dcf0", wallLow: "#c2b8dc", floor: "#9a8fb0", floor2: "#8e83a4", trim: "#776c92" }
};

export function drawShell(ctx: Ctx, R: RoomPaint) {
  const p = PALETTES[R.id] ?? PALETTES.recepcion;
  const floorY = R.oy;
  const x0 = R.ox;
  const x1 = R.ox + R.w;
  const bx = x0 + DXF;
  const by = floorY - DYF;

  // pared trasera
  r(ctx, R.wallX, R.wallY, R.wallW, R.wallH, p.wall);
  // zócalo de la pared
  r(ctx, R.wallX, R.wallY + R.wallH - 9, R.wallW, 9, p.wallLow);
  r(ctx, R.wallX, R.wallY + R.wallH - 10, R.wallW, 1, darken(p.wallLow, 0.2));
  // moldura superior
  r(ctx, R.wallX, R.wallY, R.wallW, 2, lighten(p.wall, 0.25));
  r(ctx, R.wallX, R.wallY + 2, R.wallW, 1, darken(p.wall, 0.12));

  // suelo
  poly(
    ctx,
    [
      [x0, floorY],
      [x1, floorY],
      [x1 + DXF, by],
      [x0 + DXF, by]
    ],
    p.floor
  );
  // tablas del suelo
  for (let i = 1; i < 12; i++) {
    const u = (R.w / 12) * i;
    line(ctx, x0 + u, floorY, x0 + u + DXF, by, p.floor2);
  }
  line(ctx, x0, floorY - 10, x1, floorY - 10, p.floor2);
  line(ctx, x0, floorY - 22, x1, floorY - 22, p.floor2);
  line(ctx, x0, floorY - 34, x1, floorY - 34, p.floor2);

  // canto frontal de la losa
  r(ctx, x0, floorY, R.w, 4, darken(p.floor, 0.3));
  r(ctx, x0, floorY, R.w, 1, lighten(p.floor, 0.2));
  r(ctx, x0, floorY + 4, R.w, 3, darken(p.floor, 0.45));

  // pared lateral izquierda con profundidad
  poly(
    ctx,
    [
      [x0, floorY],
      [x0, R.wallY],
      [x0 + DXF, R.wallY - DYF],
      [x0 + DXF, by]
    ],
    p.wall
  );
  poly(
    ctx,
    [
      [x0, floorY],
      [x0, R.wallY],
      [x0 + DXF, R.wallY - DYF],
      [x0 + DXF, by]
    ],
    p.wallLow
  );
  ctx.save();
  ctx.globalAlpha = 0.55;
  poly(
    ctx,
    [
      [x0, floorY],
      [x0, R.wallY],
      [x0 + DXF, R.wallY - DYF],
      [x0 + DXF, by]
    ],
    p.wall
  );
  ctx.restore();
  line(ctx, x0, R.wallY, x0 + DXF, R.wallY - DYF, darken(p.wall, 0.2));
  line(ctx, x0, floorY, x0 + DXF, by, darken(p.wall, 0.28));

  // separador derecho
  r(ctx, x1 - 2, R.wallY, 4, floorY - R.wallY, darken(p.wall, 0.35));
  r(ctx, x1 + DXF - 2, R.wallY - DYF, 3, by - (R.wallY - DYF), darken(p.wall, 0.45));
}

/* ============ utilidades de pared ============ */
let CURRENT_CTX: Ctx | null = null;

function wallItem(R: RoomPaint, u: number, z: number, w: number, h: number, c: string) {
  if (!CURRENT_CTX) return;
  r(CURRENT_CTX, R.wallX + u, R.wallY + R.wallH - z - h, w, h, c);
}

function wallFrame(R: RoomPaint, u: number, z: number, w: number, h: number, c: string) {
  wallItem(R, u - 1, z - 1, w + 2, h + 2, "#3a2c22");
  wallItem(R, u, z, w, h, c);
  wallItem(R, u + 1, z + 1, w - 2, h - 2, lighten(c, 0.2));
}

/* ============ salas ============ */
function recepcion(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;
  const p = PALETTES.recepcion;

  // alfombra roja de entrada
  poly(
    ctx,
    [
      [ox + 240, oy],
      [ox + 345, oy],
      [ox + 345 + DXF, oy - DYF],
      [ox + 240 + DXF, oy - DYF]
    ],
    "#a8342f"
  );
  poly(
    ctx,
    [
      [ox + 246, oy - 2],
      [ox + 339, oy - 2],
      [ox + 339 + DXF - 6, oy - DYF + 3],
      [ox + 246 + DXF - 6, oy - DYF + 3]
    ],
    "#c2453c"
  );

  // logo en la pared
  wallItem(R, 228, 10, 130, 30, "#1d2433");
  wallItem(R, 230, 12, 126, 26, "#242c40");
  const lx = R.wallX + 234;
  const ly = R.wallY + R.wallH - 34;
  r(ctx, lx, ly, 12, 12, "#6fe3ff");
  r(ctx, lx + 3, ly + 3, 6, 6, "#242c40");
  r(ctx, lx + 1, ly - 2, 3, 2, "#6fe3ff");
  r(ctx, lx + 8, ly - 2, 3, 2, "#6fe3ff");
  r(ctx, lx + 16, ly + 2, 62, 3, "#ffffff");
  r(ctx, lx + 16, ly + 8, 46, 2, "#8fd8f0");
  r(ctx, lx + 16, ly + 13, 54, 2, "#4a5a78");

  // mostrador de recepción
  desk(ctx, ox, oy, 236, 34, 110, 20, "#d9c39c", 24);
  r(ctx, ox + 240, oy - 24 - 34 * KY + 2, 102, 4, "#e9dcc2");
  monitor(ctx, ox, oy, 262, 36, 24, "#8fe9ff", "#2b3040");
  papers(ctx, ox, oy, 296, 38, 24);
  coffee(ctx, ox, oy, 312, 40, 24);

  // sala de espera
  sofa(ctx, ox, oy, 92, 30, 62, "#3f6f8f");
  rug(ctx, ox, oy, 84, 24, 84, 26, "#2f5a76", "#3a6b8a");
  table(ctx, ox, oy, 104, 48, 40, 18, WOOD.dark, 10);
  plant(ctx, ox, oy, 78, 52, 1);
  plant(ctx, ox, oy, 168, 54, 0.9);

  // estantería lateral
  shelf(ctx, ox, oy, 8, 44, 54, 40, WOOD.dark);
  plant(ctx, ox, oy, 60, 56, 0.8);

  // lado derecho: zona de espera
  sofa(ctx, ox, oy, 470, 30, 56, "#8a5a3a");
  plant(ctx, ox, oy, 440, 52, 1);
  shelf(ctx, ox, oy, 520, 44, 48, 36, WOOD.dark);
  plant(ctx, ox, oy, 566, 56, 0.85);

  // detalles del suelo
  r(ctx, ox + 250, oy - 6, 80, 2, "#8f2c28");
  r(ctx, ox + 250, oy - 12, 80, 1, "#8f2c28");
}

function aprobaciones(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // pantalla grande de aprobaciones
  wallItem(R, 14, 8, 76, 32, "#22303c");
  wallItem(R, 16, 10, 72, 28, "#152028");
  wallItem(R, 20, 14, 10, 10, "#4fc27a");
  wallItem(R, 23, 22, 4, 4, "#4fc27a");
  wallItem(R, 23, 19, 6, 3, "#4fc27a");
  wallItem(R, 36, 27, 44, 3, "#7fe0a4");
  wallItem(R, 36, 21, 30, 2, "#456b58");
  wallItem(R, 36, 16, 36, 2, "#456b58");

  // estantes de expedientes
  shelf(ctx, ox, oy, 160, 46, 26, 34, WOOD.dark, ["#4fc27a", "#3b8fa8", "#d9b45a"]);

  // escritorios
  desk(ctx, ox, oy, 18, 32, 46, 18, WOOD.mid);
  monitor(ctx, ox, oy, 26, 34, 20, "#7fe0a4");
  papers(ctx, ox, oy, 48, 36, 20);
  chair(ctx, ox, oy, 30, 52, "#2f3444");

  desk(ctx, ox, oy, 74, 32, 46, 18, WOOD.mid);
  monitor(ctx, ox, oy, 82, 34, 20, "#7fe0a4");
  papers(ctx, ox, oy, 104, 36, 20);
  chair(ctx, ox, oy, 86, 52, "#2f3444");

  // archivador
  crate(ctx, ox, oy, 132, 52, 20, "#8d9a74");
  plant(ctx, ox, oy, 152, 58, 0.7);
  plant(ctx, ox, oy, 6, 58, 0.8);
}

function informes(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // pantalla de métricas
  wallItem(R, 12, 6, 92, 36, "#1c2b3a");
  wallChart(ctx, R.wallX + 16, R.wallY + R.wallH - 38, 84, 30, "#132435", ["#4ad6c2", "#4aa3e8", "#f0c24b"]);

  // pizarra
  wallFrame(R, 122, 10, 58, 30, "#f2efe4");
  wallItem(R, 126, 30, 22, 2, "#8fa6b8");
  wallItem(R, 126, 25, 30, 2, "#8fa6b8");
  wallItem(R, 126, 20, 18, 2, "#8fa6b8");
  wallItem(R, 126, 15, 34, 2, "#c05555");

  desk(ctx, ox, oy, 18, 34, 58, 18, "#6f7f8f");
  monitor(ctx, ox, oy, 26, 36, 20, "#8fe9ff");
  monitor(ctx, ox, oy, 52, 36, 20, "#4aa3e8");
  chair(ctx, ox, oy, 40, 54, "#2f3444");

  desk(ctx, ox, oy, 108, 40, 56, 16, "#6f7f8f");
  laptop(ctx, ox, oy, 124, 42, 20, "#8fe9ff");
  chair(ctx, ox, oy, 130, 56, "#2f3444");

  plant(ctx, ox, oy, 172, 58, 0.8);
  plant(ctx, ox, oy, 4, 58, 0.75);
  crate(ctx, ox, oy, 92, 54, 12, "#5a6b7a");
}

function produccion(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // moodboard
  wallItem(R, 10, 8, 74, 32, "#3b2f3a");
  const sw = ["#e85d75", "#f0c24b", "#5bc0be", "#a06cd5", "#f2a65a", "#8fd8f0"];
  for (let i = 0; i < 6; i++) {
    wallItem(R, 14 + (i % 3) * 24, 12 + Math.floor(i / 3) * 14, 18, 10, sw[i]);
  }

  // calendario de contenido
  wallFrame(R, 100, 8, 70, 34, "#f4f1e8");
  wallItem(R, 102, 12, 66, 12, "#c2477a");
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 5; j++) {
      if ((i + j) % 4 === 0) wallItem(R, 106 + j * 12, 26 + i * 4 - 4, 8, 3, "#8b5cf6");
      else wallItem(R, 106 + j * 12, 26 + i * 4 - 4, 8, 2, "#c9c3d4");
    }
  }

  // mesa grande de trabajo
  table(ctx, ox, oy, 52, 26, 82, 24, "#b58a63", 18);
  papers(ctx, ox, oy, 62, 32, 18);
  papers(ctx, ox, oy, 82, 34, 18);
  r(ctx, ox + 104 + 30 * KX, oy - 30 * KY - 20, 12, 2, "#e85d75");
  r(ctx, ox + 104 + 30 * KX, oy - 30 * KY - 17, 9, 2, "#5bc0be");
  coffee(ctx, ox, oy, 118, 36, 18);

  // cámara sobre trípode
  const cx = ox + 150 + 44 * KX;
  const cy = oy - 44 * KY;
  r(ctx, cx, cy - 18, 2, 18, "#2a2f3e");
  r(ctx, cx - 4, cy - 6, 10, 2, "#2a2f3e");
  r(ctx, cx - 8, cy - 24, 12, 8, "#2a2f3e");
  r(ctx, cx - 6, cy - 22, 6, 4, "#6fe3ff");
  r(ctx, cx + 4, cy - 22, 3, 3, "#3a4152");

  // estantería de materiales
  shelf(ctx, ox, oy, 8, 46, 34, 34, WOOD.dark, ["#e85d75", "#f0c24b", "#5bc0be"]);

  // sillas
  chair(ctx, ox, oy, 60, 52, "#8b5cf6");
  chair(ctx, ox, oy, 116, 52, "#8b5cf6");

  plant(ctx, ox, oy, 172, 56, 0.9);
  crate(ctx, ox, oy, 36, 56, 14, "#8b5cf6");
}

function inmobiliaria(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // fotos de propiedades
  wallFrame(R, 10, 22, 26, 18, "#9fc3a0");
  wallFrame(R, 42, 22, 26, 18, "#b8c9a0");
  wallFrame(R, 74, 22, 26, 18, "#a0bcc9");
  // tejados
  wallItem(R, 14, 30, 18, 2, "#5d7c58");
  wallItem(R, 14, 27, 6, 6, "#d9c9a0");
  wallItem(R, 46, 29, 18, 2, "#6d7c58");
  wallItem(R, 46, 26, 6, 6, "#d9c9a0");
  wallItem(R, 78, 28, 18, 2, "#587c7c");
  wallItem(R, 78, 25, 6, 6, "#d9c9a0");

  // pantalla con propiedad destacada
  wallItem(R, 112, 6, 70, 36, "#2a3a2e");
  wallItem(R, 114, 8, 66, 32, "#79a879");
  wallItem(R, 120, 20, 24, 14, "#e7e0c8");
  wallItem(R, 118, 17, 30, 3, "#b3543f");
  wallItem(R, 126, 24, 4, 5, "#6a8ea8");
  wallItem(R, 134, 24, 4, 5, "#6a8ea8");
  wallItem(R, 148, 26, 24, 8, "#3f6b46");

  desk(ctx, ox, oy, 22, 36, 52, 18, WOOD.mid);
  monitor(ctx, ox, oy, 30, 38, 20, "#a9e8b8");
  papers(ctx, ox, oy, 54, 40, 20);
  chair(ctx, ox, oy, 34, 56, "#4a5a44");

  // maqueta de casa sobre pedestal
  crate(ctx, ox, oy, 86, 40, 16, "#c9b48f");
  const mx = ox + 88 + 42 * KX;
  const my = oy - 42 * KY - 16;
  r(ctx, mx, my - 6, 14, 8, "#e7e0c8");
  poly(ctx, [[mx - 2, my - 6], [mx + 16, my - 6], [mx + 7, my - 12]], "#b3543f");
  r(ctx, mx + 5, my - 3, 4, 5, "#6a8ea8");

  sofa(ctx, ox, oy, 118, 40, 50, "#7a8f6a");
  plant(ctx, ox, oy, 172, 56, 0.9);
  plant(ctx, ox, oy, 4, 56, 0.8);
  rug(ctx, ox, oy, 110, 34, 76, 30, "#6d7f5c", "#7f936c");
}

function restaurante(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // pizarra del menú
  wallFrame(R, 8, 6, 54, 34, "#2f3a33");
  wallItem(R, 12, 32, 30, 3, "#f2efe4");
  wallItem(R, 12, 26, 42, 2, "#c9c3b4");
  wallItem(R, 12, 21, 34, 2, "#c9c3b4");
  wallItem(R, 12, 16, 38, 2, "#c9c3b4");
  wallItem(R, 12, 11, 24, 2, "#e0b45a");

  // platos en la pared
  const dishes = ["#d97a4a", "#e8a04b", "#c95f4a"];
  dishes.forEach((c, i) => {
    const x = R.wallX + 78 + i * 26;
    const y = R.wallY + R.wallH - 30;
    r(ctx, x, y, 18, 18, "#f4f1e8");
    r(ctx, x + 2, y + 2, 14, 14, c);
    r(ctx, x + 6, y + 6, 6, 4, "#f0c24b");
  });

  // lámparas colgantes
  for (let i = 0; i < 3; i++) {
    const x = R.wallX + 120 + i * 22;
    r(ctx, x, R.wallY, 1, 12, "#2a2f3e");
    r(ctx, x - 3, R.wallY + 12, 7, 3, "#f0c24b");
  }

  // barra
  desk(ctx, ox, oy, 16, 28, 92, 16, "#8a4f30", 22);
  r(ctx, ox + 20, oy - 22 - 28 * KY + 2, 84, 4, "#a9643f");
  // taburetes
  for (let i = 0; i < 4; i++) {
    const bu = 26 + i * 22;
    r(ctx, ox + bu + 34 * KX, oy - 34 * KY - 14, 8, 3, "#c95f4a");
    r(ctx, ox + bu + 34 * KX + 2, oy - 34 * KY - 11, 3, 11, "#4a3a32");
  }
  // platos servidos
  r(ctx, ox + 36 + 30 * KY, oy - 30 * KY - 24, 10, 3, "#f4f1e8");
  r(ctx, ox + 62 + 30 * KY, oy - 30 * KY - 24, 10, 3, "#f4f1e8");

  // mesa de clientes
  table(ctx, ox, oy, 124, 30, 44, 20, "#7d5232", 16);
  chair(ctx, ox, oy, 120, 44, "#c95f4a");
  chair(ctx, ox, oy, 156, 44, "#c95f4a");
  plant(ctx, ox, oy, 174, 54, 0.85);
  plant(ctx, ox, oy, 2, 54, 0.8);
}

function tienda(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // franjas neón
  wallItem(R, 0, 32, 100, 2, "#8b6cf0");
  wallItem(R, 0, 12, 100, 2, "#4ad6c2");
  wallItem(R, 110, 34, 84, 2, "#e85d9e");

  // pantalla gaming
  wallItem(R, 96, 6, 84, 34, "#191428");
  wallItem(R, 98, 8, 80, 30, "#241b3d");
  wallItem(R, 104, 16, 68, 16, "#3a2a6b");
  wallItem(R, 112, 20, 12, 8, "#e85d9e");
  wallItem(R, 130, 18, 16, 10, "#4ad6c2");
  wallItem(R, 152, 22, 12, 6, "#f0c24b");

  // estantería con gadgets
  shelf(ctx, ox, oy, 8, 44, 46, 34, "#2f2a44", ["#8b6cf0", "#4ad6c2", "#e85d9e"]);
  // audífonos en exhibidor
  const hx = ox + 62 + 46 * KX;
  const hy = oy - 46 * KY;
  r(ctx, hx, hy - 12, 2, 12, "#3a4152");
  r(ctx, hx - 5, hy - 18, 12, 3, "#3a4152");
  r(ctx, hx - 6, hy - 16, 3, 6, "#8b6cf0");
  r(ctx, hx + 5, hy - 16, 3, 6, "#8b6cf0");

  // mostrador
  desk(ctx, ox, oy, 100, 36, 60, 18, "#2f2a44", 20);
  monitor(ctx, ox, oy, 110, 38, 22, "#e85d9e", "#1b1728");
  laptop(ctx, ox, oy, 138, 40, 22, "#8fe9ff");
  chair(ctx, ox, oy, 120, 54, "#3a2a6b");

  // teclado RGB
  r(ctx, ox + 150 + 30 * KX, oy - 30 * KY - 24, 14, 4, "#1b1728");
  ["#e85d9e", "#4ad6c2", "#f0c24b", "#8b6cf0"].forEach((c, i) => {
    r(ctx, ox + 151 + 30 * KX + i * 3, oy - 30 * KY - 23, 2, 2, c);
  });

  plant(ctx, ox, oy, 172, 56, 0.8);
  crate(ctx, ox, oy, 70, 56, 12, "#2f2a44");
  rug(ctx, ox, oy, 92, 30, 74, 26, "#221c36", "#2b2344");
}

function direccion(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // ventanal
  wallItem(R, 6, 8, 62, 32, "#2a3346");
  wallItem(R, 9, 11, 56, 26, "#8fd8f0");
  wallItem(R, 9, 22, 56, 2, "#c9eef8");
  r(ctx, R.wallX + 36, R.wallY + R.wallH - 37, 2, 32, "#2a3346");

  // biblioteca
  shelf(ctx, ox, oy, 74, 48, 44, 40, "#6b4326", ["#c95f5f", "#4f8fd6", "#5fbf7a", "#e0b45a"]);

  // mapa del mundo
  wallFrame(R, 126, 8, 62, 32, "#2c4a5e");
  wallItem(R, 130, 30, 14, 8, "#6fae7a");
  wallItem(R, 148, 22, 18, 12, "#6fae7a");
  wallItem(R, 170, 28, 10, 7, "#6fae7a");
  wallItem(R, 136, 16, 26, 6, "#6fae7a");

  // escritorio principal
  desk(ctx, ox, oy, 52, 30, 84, 24, "#6b4326", 20);
  monitor(ctx, ox, oy, 64, 33, 23, "#8fe9ff", "#2b3040");
  monitor(ctx, ox, oy, 96, 33, 23, "#f0c24b", "#2b3040");
  papers(ctx, ox, oy, 84, 38, 23);
  coffee(ctx, ox, oy, 120, 40, 23);
  officeChair(ctx, ox, oy, 84, 56, "#2f3444");

  plant(ctx, ox, oy, 168, 56, 1);
  rug(ctx, ox, oy, 44, 26, 100, 30, "#5a3f2a", "#6b4a32");
}

function agentes(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // pantalla de red neuronal
  wallItem(R, 10, 6, 70, 34, "#1d2a30");
  wallItem(R, 12, 8, 66, 30, "#142026");
  const nx = R.wallX + 45;
  const ny = R.wallY + R.wallH - 22;
  const nodes: [number, number][] = [
    [-22, -6], [-8, -12], [6, -4], [20, -10], [-16, 8], [2, 8], [18, 6]
  ];
  nodes.forEach((n, i) => {
    const col = i % 2 ? "#4ad6c2" : "#4aa3e8";
    r(ctx, nx + n[0], ny + n[1], 3, 3, col);
  });
  [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [5, 6]].forEach(([a, b]) => {
    line(ctx, nx + nodes[a][0] + 1, ny + nodes[a][1] + 1, nx + nodes[b][0] + 1, ny + nodes[b][1] + 1, "rgba(74,214,194,.45)");
  });

  // pizarra de tareas
  wallFrame(R, 96, 10, 60, 28, "#f2efe4");
  wallItem(R, 100, 30, 20, 2, "#4ad6c2");
  wallItem(R, 100, 25, 30, 2, "#8fa6b8");
  wallItem(R, 100, 20, 16, 2, "#8fa6b8");
  wallItem(R, 128, 30, 4, 4, "#4fc27a");

  // isla de escritorios
  desk(ctx, ox, oy, 14, 30, 54, 18, "#48525f");
  monitor(ctx, ox, oy, 22, 32, 20, "#4ad6c2");
  chair(ctx, ox, oy, 30, 52, "#2f3444");

  desk(ctx, ox, oy, 72, 30, 54, 18, "#48525f");
  monitor(ctx, ox, oy, 80, 32, 20, "#4aa3e8");
  chair(ctx, ox, oy, 88, 52, "#2f3444");

  desk(ctx, ox, oy, 128, 30, 54, 18, "#48525f");
  monitor(ctx, ox, oy, 136, 32, 20, "#f0c24b");
  chair(ctx, ox, oy, 144, 52, "#2f3444");

  // robot de apoyo
  const rx = ox + 168 + 48 * KX;
  const ry = oy - 48 * KY;
  r(ctx, rx, ry - 20, 12, 12, "#c9d6d8");
  r(ctx, rx + 2, ry - 18, 8, 6, "#22303c");
  r(ctx, rx + 3, ry - 16, 2, 2, "#4ad6c2");
  r(ctx, rx + 7, ry - 16, 2, 2, "#4ad6c2");
  r(ctx, rx + 3, ry - 8, 6, 8, "#8fa8ad");
  r(ctx, rx + 1, ry - 6, 2, 4, "#8fa8ad");
  r(ctx, rx + 9, ry - 6, 2, 4, "#8fa8ad");
  r(ctx, rx + 5, ry - 23, 1, 3, "#4ad6c2");

  plant(ctx, ox, oy, 4, 56, 0.7);
  plant(ctx, ox, oy, 178, 56, 0.75);
}

function reuniones(ctx: Ctx, R: RoomPaint) {
  const { ox, oy } = R;

  // pantalla de presentación
  wallItem(R, 10, 8, 64, 32, "#2a2540");
  wallItem(R, 12, 10, 60, 28, "#1d1a30");
  wallItem(R, 18, 16, 30, 3, "#b58cf0");
  wallItem(R, 18, 22, 44, 2, "#6b5f8f");
  wallItem(R, 18, 27, 24, 2, "#6b5f8f");

  // ventanal
  wallItem(R, 92, 8, 74, 30, "#2a3346");
  wallItem(R, 95, 11, 68, 24, "#8fd8f0");
  wallItem(R, 95, 21, 68, 2, "#c9eef8");
  r(ctx, R.wallX + 128, R.wallY + R.wallH - 38, 2, 30, "#2a3346");

  // mesa de reuniones
  table(ctx, ox, oy, 26, 26, 118, 26, "#4a3f66", 20);
  // sillas
  for (let i = 0; i < 5; i++) {
    chair(ctx, ox, oy, 32 + i * 22, 54, "#6b5f8f");
    if (i < 4) chair(ctx, ox, oy, 40 + i * 22, 18, "#6b5f8f");
  }
  // papeles y café
  papers(ctx, ox, oy, 46, 32, 22);
  papers(ctx, ox, oy, 92, 34, 22);
  coffee(ctx, ox, oy, 74, 34, 22);
  coffee(ctx, ox, oy, 112, 30, 22);

  plant(ctx, ox, oy, 162, 54, 0.9);
  plant(ctx, ox, oy, 4, 54, 0.8);
  rug(ctx, ox, oy, 20, 22, 130, 36, "#4a4266", "#565080");
}

const PAINTERS: Record<string, (ctx: Ctx, R: RoomPaint) => void> = {
  recepcion,
  aprobaciones,
  informes,
  produccion,
  inmobiliaria,
  restaurante,
  tienda,
  direccion,
  agentes,
  reuniones
};

export function drawRoomContents(ctx: Ctx, R: RoomPaint) {
  const fn = PAINTERS[R.id];
  if (!fn) return;
  CURRENT_CTX = ctx;
  fn(ctx, R);
  CURRENT_CTX = null;
}

export { wallItem, wallFrame, mix };
