/* ============================================================
   PixelWorks — núcleo de dibujo isométrico (proyección cabinet)
   Coordenadas de diseño: 960 x 600
   ============================================================ */

export const DESIGN_W = 960;
export const DESIGN_H = 600;

export const BX = 92;          // borde izquierdo de la fachada
export const BW = 586;         // ancho de la fachada
export const DEPTH = 62;       // profundidad de las salas (px)
export const KX = 0.92;        // profundidad -> desplazamiento X
export const KY = 0.47;        // profundidad -> desplazamiento Y
export const DXF = DEPTH * KX; // ~57
export const DYF = DEPTH * KY; // ~29

export const BASE_Y = 470;
export const ROOF_Y = 132;

export interface FloorBand {
  y0: number;
  y1: number;
}

export const FLOORS: FloorBand[] = [
  { y0: 378, y1: 470 }, // planta baja
  { y0: 296, y1: 378 },
  { y0: 214, y1: 296 },
  { y0: 132, y1: 214 }
];

export const ROOM_W = BW / 3;

export const INK = "#171b26";
export const INK_SOFT = "#242a3a";

export interface BoxColors {
  front: string;
  top: string;
  side: string;
  line?: string;
}

export type Ctx = CanvasRenderingContext2D;

export function r(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function stroke(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  lw = 1
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));
}

export function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, lw = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
  ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
  ctx.stroke();
}

export function poly(ctx: Ctx, pts: [number, number][], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = Math.round(p[0]);
    const y = Math.round(p[1]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

export function polyLine(ctx: Ctx, pts: [number, number][], color: string, lw = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = Math.round(p[0]);
    const y = Math.round(p[1]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();
}

/** Caja isométrica: u = horizontal, v = profundidad, z = altura. */
export function box(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  d: number,
  h: number,
  z: number,
  c: BoxColors,
  outline = true
) {
  const x = ox + u + v * KX;
  const y = oy - v * KY;

  // cara superior
  poly(
    ctx,
    [
      [x, y - z - h],
      [x + w, y - z - h],
      [x + w + d * KX, y - d * KY - z - h],
      [x + d * KX, y - d * KY - z - h]
    ],
    c.top
  );
  // cara lateral derecha
  poly(
    ctx,
    [
      [x + w, y - z - h],
      [x + w + d * KX, y - d * KY - z - h],
      [x + w + d * KX, y - d * KY - z],
      [x + w, y - z]
    ],
    c.side
  );
  // cara frontal
  r(ctx, x, y - z - h, w, h, c.front);

  if (outline) {
    polyLine(
      ctx,
      [
        [x, y - z - h],
        [x + w, y - z - h],
        [x + w + d * KX, y - d * KY - z - h],
        [x + d * KX, y - d * KY - z - h]
      ],
      c.line || "rgba(20,16,24,.35)"
    );
    stroke(ctx, x, y - z - h, w, h, c.line || "rgba(20,16,24,.35)");
    line(ctx, x + w, y - z - h, x + w + d * KX, y - d * KY - z - h, c.line || "rgba(20,16,24,.35)");
    line(ctx, x + w, y - z, x + w + d * KX, y - d * KY - z, c.line || "rgba(20,16,24,.35)");
  }
}

/** Caja con colores derivados de un color base. */
export function boxC(
  ctx: Ctx,
  ox: number,
  oy: number,
  u: number,
  v: number,
  w: number,
  d: number,
  h: number,
  z: number,
  base: string,
  outline = true
) {
  box(ctx, ox, oy, u, v, w, d, h, z, {
    front: base,
    top: lighten(base, 0.18),
    side: darken(base, 0.22)
  }, outline);
}

/* ---------- utilidades de color ---------- */
function clamp(v: number) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

export function rgbToHex(r: number, g: number, b: number) {
  return (
    "#" +
    [r, g, b]
      .map((v) => clamp(v).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function lighten(hex: string, f: number) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
}

export function darken(hex: string, f: number) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - f), g * (1 - f), b * (1 - f));
}

export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/* ---------- texto ---------- */
export function label(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  opts: {
    size?: number;
    color?: string;
    align?: CanvasTextAlign;
    font?: string;
    shadow?: string;
    baseline?: CanvasTextBaseline;
  } = {}
) {
  const size = opts.size ?? 10;
  ctx.font = `${size}px ${opts.font ?? '"VT323", monospace'}`;
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = opts.baseline ?? "alphabetic";
  if (opts.shadow) {
    ctx.fillStyle = opts.shadow;
    ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  }
  ctx.fillStyle = opts.color ?? "#fff";
  ctx.fillText(text, Math.round(x), Math.round(y));
}

/* ---------- personajes ---------- */
export interface PersonStyle {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes?: string;
  accent?: string;
}

export function drawPerson(
  ctx: Ctx,
  x: number,
  y: number,
  st: PersonStyle,
  frame = 0,
  opts: { scale?: number; backpack?: boolean; flip?: boolean } = {}
) {
  const s = opts.scale ?? 1;
  const O = "#171a24";
  const shoes = st.shoes ?? "#2a2230";

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (s !== 1) ctx.scale(s, s);
  if (opts.flip) ctx.scale(-1, 1);

  // sombra
  ctx.fillStyle = "rgba(10,12,20,.28)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = frame === 1 || frame === 3 ? -1 : 0;
  const l1 = frame === 1 ? 2 : frame === 3 ? -2 : 0;
  const l2 = -l1;

  const outline = (rx: number, ry: number, rw: number, rh: number, fill: string) => {
    r(ctx, rx - 1, ry - 1, rw + 2, rh + 2, O);
    r(ctx, rx, ry, rw, rh, fill);
  };

  // piernas
  outline(-5 + l1, -9, 4, 8, st.pants);
  outline(1 + l2, -9, 4, 8, st.pants);
  // zapatos
  r(ctx, -6 + l1, -2, 5, 2, shoes);
  r(ctx, 1 + l2, -2, 5, 2, shoes);

  // torso
  outline(-6, -20 + bob, 12, 11, st.shirt);
  if (st.accent) r(ctx, -6, -20 + bob, 12, 2, st.accent);

  // brazos
  outline(-9, -19 + bob, 3, 8, st.shirt);
  outline(6, -19 + bob, 3, 8, st.shirt);
  r(ctx, -9, -12 + bob, 3, 3, st.skin);
  r(ctx, 6, -12 + bob, 3, 3, st.skin);

  // cabeza
  outline(-5, -30 + bob, 10, 10, st.skin);
  // pelo
  r(ctx, -6, -31 + bob, 12, 4, st.hair);
  r(ctx, -6, -28 + bob, 2, 4, st.hair);
  r(ctx, 4, -28 + bob, 2, 4, st.hair);
  // ojos
  r(ctx, -3, -25 + bob, 1, 2, O);
  r(ctx, 2, -25 + bob, 1, 2, O);
  // boca
  r(ctx, -1, -22 + bob, 2, 1, darken(st.skin, 0.25));

  if (opts.backpack) {
    outline(-9, -20 + bob, 4, 9, "#3b4a63");
  }

  ctx.restore();
}
