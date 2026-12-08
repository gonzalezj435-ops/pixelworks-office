import {
  box,
  boxC,
  darken,
  KX,
  KY,
  lighten,
  line,
  poly,
  r,
  stroke,
  type Ctx
} from "./iso";

/** Punto de la cara frontal de un objeto. */
export function face(
  ox: number,
  oy: number,
  u: number,
  v: number,
  z: number,
  h: number
) {
  return { x: ox + u + v * KX, y: oy - v * KY - z - h };
}

export type WoodTone = "light" | "mid" | "dark" | "white" | "metal" | "dark_wood";

export const WOOD: Record<WoodTone, string> = {
  light: "#c08a58",
  mid: "#a9744a",
  dark: "#7d5232",
  dark_wood: "#6b4326",
  white: "#e7e3d8",
  metal: "#4a5162"
};

/* ---------------- escritorio ---------------- */
export function desk(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  d: number,
  c = WOOD.mid,
  hz = 17
) {
  const leg = darken(c, 0.38);
  boxC(ctx, ox, oy, u + 2, v + 2, 4, 4, hz, 0, leg);
  boxC(ctx, ox, oy, u + w - 6, v + 2, 4, 4, hz, 0, leg);
  boxC(ctx, ox, oy, u + 2, v + d - 6, 4, 4, hz, 0, leg);
  boxC(ctx, ox, oy, u + w - 6, v + d - 6, 4, 4, hz, 0, leg);
  boxC(ctx, ox, oy, u, v, w, d, 3, hz, c);
  // cajonera
  if (w > 34) {
    boxC(ctx, ox, oy, u + w - 12, v + 3, 9, d - 6, hz - 2, 0, darken(c, 0.12));
    r(ctx, ox + u + w - 11 + 3 * KX, oy - 3 * KY - hz + 6, 7, 1, darken(c, 0.4));
    r(ctx, ox + u + w - 11 + 3 * KX, oy - 3 * KY - hz + 11, 7, 1, darken(c, 0.4));
  }
}

/* ---------------- silla ---------------- */
export function chair(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  c = "#2f3444",
  back = true
) {
  boxC(ctx, ox, oy, u + 2, v + 2, 2, 2, 10, 0, darken(c, 0.3));
  boxC(ctx, ox, oy, u + 9, v + 2, 2, 2, 10, 0, darken(c, 0.3));
  boxC(ctx, ox, oy, u + 2, v + 9, 2, 2, 10, 0, darken(c, 0.3));
  boxC(ctx, ox, oy, u + 9, v + 9, 2, 2, 10, 0, darken(c, 0.3));
  boxC(ctx, ox, oy, u + 1, v + 1, 11, 11, 3, 10, c);
  if (back) boxC(ctx, ox, oy, u + 1, v + 1, 11, 3, 11, 13, c);
}

export function officeChair(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  c = "#2f3444"
) {
  boxC(ctx, ox, oy, u + 4, v + 4, 2, 2, 8, 0, "#20242e");
  boxC(ctx, ox, oy, u + 1, v + 1, 12, 12, 3, 9, c);
  boxC(ctx, ox, oy, u + 1, v + 1, 12, 3, 12, 12, lighten(c, 0.08));
  boxC(ctx, ox, oy, u + 2, v + 9, 10, 2, 3, 12, darken(c, 0.2));
}

/* ---------------- monitor ---------------- */
export function monitor(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  z: number,
  glow = "#6fe3ff",
  body = "#2b3040"
) {
  boxC(ctx, ox, oy, u + 5, v + 4, 9, 5, 2, z, body);
  boxC(ctx, ox, oy, u + 8, v + 5, 3, 3, 5, z + 2, body);
  boxC(ctx, ox, oy, u + 1, v + 3, 17, 3, 12, z + 7, body);
  const f = face(ox, oy, u + 2, v + 3, z + 7, 10);
  r(ctx, f.x + 1, f.y + 1, 13, 8, glow);
  r(ctx, f.x + 2, f.y + 2, 6, 1, lighten(glow, 0.5));
  r(ctx, f.x + 2, f.y + 4, 9, 1, "rgba(255,255,255,.45)");
  r(ctx, f.x + 2, f.y + 6, 7, 1, "rgba(255,255,255,.3)");
}

export function laptop(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  z: number,
  glow = "#8fe9ff"
) {
  boxC(ctx, ox, oy, u, v, 12, 8, 1.5, z, "#3a4152");
  boxC(ctx, ox, oy, u + 1, v, 10, 1, 7, z + 1.5, "#2b3040");
  const f = face(ox, oy, u + 1.5, v, z + 1.5, 6);
  r(ctx, f.x + 1, f.y + 1, 7, 5, glow);
  r(ctx, f.x + 2, f.y + 2, 4, 1, "rgba(255,255,255,.5)");
}

/* ---------------- planta ---------------- */
export function plant(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  size = 1
) {
  const s = size;
  boxC(ctx, ox, oy, u + 3 * s, v + 3 * s, 6 * s, 6 * s, 6 * s, 0, "#b5651d");
  const b = face(ox, oy, u + 3 * s, v + 3 * s, 0, 6 * s);
  const cx = b.x + 3 * s;
  const cy = b.y - 1;
  r(ctx, cx - 1, cy - 7 * s, 2, 8 * s, "#2f7d4a");
  r(ctx, cx - 6 * s, cy - 9 * s, 5 * s, 3 * s, "#3aa765");
  r(ctx, cx + 1, cy - 10 * s, 5 * s, 3 * s, "#3aa765");
  r(ctx, cx - 5 * s, cy - 12 * s, 4 * s, 3 * s, "#4cc47a");
  r(ctx, cx + 1, cy - 13 * s, 3 * s, 3 * s, "#4cc47a");
  r(ctx, cx - 1, cy - 15 * s, 3 * s, 3 * s, "#5fd88c");
  r(ctx, cx - 8 * s, cy - 7 * s, 3, 2, "#3aa765");
  r(ctx, cx + 5 * s, cy - 7 * s, 3, 2, "#3aa765");
}

/* ---------------- estantería ---------------- */
export function shelf(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  h: number,
  c = WOOD.dark,
  books: string[] = []
) {
  boxC(ctx, ox, oy, u, v, w, 10, h, 0, c);
  const f = face(ox, oy, u, v, 0, h);
  for (let i = 1; i <= 3; i++) {
    r(ctx, f.x + 1, f.y + (h * i) / 4, w - 2, 1, darken(c, 0.4));
  }
  const cols = books.length ? books : ["#c95f5f", "#4f8fd6", "#5fbf7a", "#e0b45a"];
  for (let row = 0; row < 3; row++) {
    const by = f.y + (h * row) / 4 + 2;
    const bh = h / 4 - 4;
    for (let i = 0; i < Math.floor(w / 6); i++) {
      if ((i + row) % 3 === 0) continue;
      r(ctx, f.x + 3 + i * 6, by, 4, bh, cols[(i + row) % cols.length]);
    }
  }
}

/* ---------------- sofá ---------------- */
export function sofa(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  c = "#b5443f"
) {
  boxC(ctx, ox, oy, u, v, w, 16, 8, 0, darken(c, 0.15));
  boxC(ctx, ox, oy, u, v, w, 5, 14, 8, c);
  boxC(ctx, ox, oy, u, v + 5, w, 11, 4, 8, lighten(c, 0.12));
  boxC(ctx, ox, oy, u, v, 4, 16, 16, 0, darken(c, 0.05));
  boxC(ctx, ox, oy, u + w - 4, v, 4, 16, 16, 0, darken(c, 0.05));
}

/* ---------------- mesa ---------------- */
export function table(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  d: number,
  c = WOOD.mid,
  hz = 16
) {
  boxC(ctx, ox, oy, u + 3, v + 3, 3, 3, hz, 0, darken(c, 0.4));
  boxC(ctx, ox, oy, u + w - 6, v + 3, 3, 3, hz, 0, darken(c, 0.4));
  boxC(ctx, ox, oy, u + 3, v + d - 6, 3, 3, hz, 0, darken(c, 0.4));
  boxC(ctx, ox, oy, u + w - 6, v + d - 6, 3, 3, hz, 0, darken(c, 0.4));
  boxC(ctx, ox, oy, u, v, w, d, 3, hz, c);
}

/* ---------------- alfombra ---------------- */
export function rug(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  d: number,
  c1: string,
  c2: string
) {
  const p1: [number, number][] = [
    [ox + u + v * KX, oy - v * KY],
    [ox + u + w + v * KX, oy - v * KY],
    [ox + u + w + (v + d) * KX, oy - (v + d) * KY],
    [ox + u + (v + d) * KX, oy - (v + d) * KY]
  ];
  poly(ctx, p1, c1);
  const p2: [number, number][] = [
    [ox + u + 3 + (v + 2) * KX, oy - (v + 2) * KY],
    [ox + u + w - 3 + (v + 2) * KX, oy - (v + 2) * KY],
    [ox + u + w - 3 + (v + d - 2) * KX, oy - (v + d - 2) * KY],
    [ox + u + 3 + (v + d - 2) * KX, oy - (v + d - 2) * KY]
  ];
  poly(ctx, p2, c2);
}

/* ---------------- pantalla de pared ---------------- */
export function wallPanel(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  frame = "#2a2f3e"
) {
  r(ctx, x - 1, y - 1, w + 2, h + 2, frame);
  r(ctx, x, y, w, h, c);
}

export function wallChart(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  bg = "#12263a",
  bars: string[] = ["#4ad6c2", "#4aa3e8", "#f0c24b"]
) {
  wallPanel(ctx, x, y, w, h, bg);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const bh = 3 + ((i * 7 + 5) % (h - 8));
    r(ctx, x + 3 + i * Math.floor((w - 6) / n), y + h - 3 - bh, 3, bh, bars[i % bars.length]);
  }
  r(ctx, x + 2, y + h - 2, w - 4, 1, "rgba(255,255,255,.25)");
}

/* ---------------- cuadro / foto ---------------- */
export function picture(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string
) {
  r(ctx, x - 2, y - 2, w + 4, h + 4, "#3a2c22");
  r(ctx, x, y, w, h, c);
  r(ctx, x + 2, y + 2, w - 4, h - 4, lighten(c, 0.25));
  r(ctx, x + 2, y + h - 5, w - 4, 3, darken(c, 0.18));
}

/* ---------------- lámpara colgante ---------------- */
export function lamp(ctx: Ctx, x: number, y: number, h = 14, c = "#f0c24b") {
  r(ctx, x, y - h, 1, h, "#2a2f3e");
  r(ctx, x - 5, y - 6, 11, 4, "#2a2f3e");
  r(ctx, x - 4, y - 5, 9, 3, c);
  r(ctx, x - 3, y - 2, 7, 1, lighten(c, 0.35));
}

/* ---------------- cajas / props ---------------- */
export function crate(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  s: number,
  c = "#b98a52"
) {
  boxC(ctx, ox, oy, u, v, s, s, s, 0, c);
  const f = face(ox, oy, u, v, 0, s);
  line(ctx, f.x, f.y, f.x + s, f.y + s, darken(c, 0.3));
  line(ctx, f.x + s, f.y, f.x, f.y + s, darken(c, 0.3));
}

export function books(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  cols: string[]
) {
  let x = u;
  cols.forEach((c, i) => {
    boxC(ctx, ox, oy, x, v, 4, 6, 7 + (i % 2) * 2, 0, c);
    x += 4;
  });
}

export function coffee(ctx: Ctx, ox: number, oy: number, u: number, v: number, z: number) {
  r(ctx, ox + u + v * KX, oy - v * KY - z - 3, 4, 3, "#f2ede3");
  r(ctx, ox + u + v * KX + 4, oy - v * KY - z - 2, 1, 1, "#f2ede3");
}

export function papers(ctx: Ctx, ox: number, oy: number, u: number, v: number, z: number) {
  r(ctx, ox + u + v * KX, oy - v * KY - z - 2, 7, 2, "#f4f1e8");
  r(ctx, ox + u + v * KX + 1, oy - v * KY - z - 3, 5, 1, "#e3dfd4");
}

/** Personaje sentado (simplificado) */
export function seatedPerson(
  ctx: Ctx,
  x: number,
  y: number,
  shirt: string,
  hair: string,
  skin: string
) {
  const O = "#171a24";
  r(ctx, x - 6, y - 12, 12, 9, O);
  r(ctx, x - 5, y - 11, 10, 8, shirt);
  r(ctx, x - 4, y - 20, 8, 8, O);
  r(ctx, x - 3, y - 19, 6, 7, skin);
  r(ctx, x - 4, y - 21, 8, 3, hair);
  r(ctx, x - 4, y - 19, 1, 3, hair);
  r(ctx, x + 3, y - 19, 1, 3, hair);
  r(ctx, x - 7, y - 8, 3, 2, skin);
  r(ctx, x + 4, y - 8, 3, 2, skin);
  r(ctx, x - 2, y - 17, 1, 1, O);
  r(ctx, x + 1, y - 17, 1, 1, O);
}

export function plantRow(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  n: number
) {
  for (let i = 0; i < n; i++) plant(ctx, ox, oy, u + i * 9, v, 0.8);
}

export { stroke };
