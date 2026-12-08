/* ============================================================
   Motor isométrico estilo Habbo — baldosas 2:1, paredes y avatares
   ============================================================ */
import { darken, lighten, label, line, poly, polyLine, r, type Ctx } from "./iso";

export const DW = 960;
export const DH = 600;
export const HW = 32; // media baldosa en X
export const HH = 16; // media baldosa en Y
export const WALL_H = 118;

export interface View {
  ox: number;
  oy: number;
  w: number;
  h: number;
}

/** Centra una sala de w×h baldosas en el lienzo. */
export function makeView(w: number, h: number): View {
  const left = (DW - (w + h) * HW) / 2;
  const top = (DH - WALL_H - (w + h) * HH) / 2;
  return { ox: left + h * HW, oy: top + WALL_H, w, h };
}

export function P(v: View, x: number, y: number) {
  return { x: v.ox + (x - y) * HW, y: v.oy + (x + y) * HH };
}

export function tilePoly(v: View, x: number, y: number, w = 1, d = 1): [number, number][] {
  const a = P(v, x, y);
  const b = P(v, x + w, y);
  const c = P(v, x + w, y + d);
  const d2 = P(v, x, y + d);
  return [
    [a.x, a.y],
    [b.x, b.y],
    [c.x, c.y],
    [d2.x, d2.y]
  ];
}

export function screenToWorld(v: View, sx: number, sy: number) {
  const dx = (sx - v.ox) / HW;
  const dy = (sy - v.oy) / HH;
  return { x: (dx + dy) / 2, y: (dy - dx) / 2 };
}

/* ---------------------------- fondo ---------------------------- */
export function paintBackdrop(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, DH);
  g.addColorStop(0, "#0a1421");
  g.addColorStop(0.5, "#0b1826");
  g.addColorStop(1, "#060a11");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, DW, DH);

  const rg = ctx.createRadialGradient(DW / 2, 300, 80, DW / 2, 330, 520);
  rg.addColorStop(0, "rgba(72,128,180,.18)");
  rg.addColorStop(0.6, "rgba(30,60,95,.08)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, DW, DH);

  for (let x = 40; x < DW; x += 42) {
    for (let y = 40; y < DH; y += 42) {
      r(ctx, x, y, 1, 1, "rgba(120,170,220,.08)");
    }
  }
}

/* ---------------------------- suelo ---------------------------- */
export interface FloorPaint {
  base: string;
  a: string;
  b: string;
  line: string;
  trim?: string;
  /** Acabado del suelo: baldosa, madera o alfombra. */
  pattern?: "tile" | "wood" | "carpet";
}

export function paintFloor(ctx: Ctx, v: View, f: FloorPaint) {
  const pattern = f.pattern ?? "tile";
  const outer: [number, number][] = [
    [P(v, 0, 0).x, P(v, 0, 0).y],
    [P(v, v.w, 0).x, P(v, v.w, 0).y],
    [P(v, v.w, v.h).x, P(v, v.w, v.h).y],
    [P(v, 0, v.h).x, P(v, 0, v.h).y]
  ];
  poly(ctx, outer, f.base);

  for (let y = 0; y < v.h; y++) {
    for (let x = 0; x < v.w; x++) {
      const alt = (x + y) % 2 === 0;
      const c =
        pattern === "carpet"
          ? (x * 7 + y * 13) % 5 === 0
            ? f.a
            : f.b
          : alt
            ? f.a
            : f.b;
      poly(ctx, tilePoly(v, x, y), c);

      const top = P(v, x, y);
      const right = P(v, x + 1, y);
      const left = P(v, x, y + 1);
      const bottom = P(v, x + 1, y + 1);

      if (pattern === "tile") {
        // bisel: luz arriba, sombra abajo, como las baldosas de Habbo
        line(ctx, top.x, top.y, right.x, right.y, lighten(c, 0.22), 1);
        line(ctx, top.x, top.y, left.x, left.y, lighten(c, 0.14), 1);
        line(ctx, left.x, left.y, bottom.x, bottom.y, darken(c, 0.16), 1);
        line(ctx, right.x, right.y, bottom.x, bottom.y, darken(c, 0.1), 1);
        if ((x * 5 + y * 3) % 7 === 0) {
          r(ctx, top.x - 6, top.y + 7, 5, 1, "rgba(255,255,255,.06)");
        }
      } else if (pattern === "wood") {
        // tablones: veta en diagonal y juntas escalonadas
        for (let k = 1; k <= 3; k++) {
          const g = P(v, x + k / 4, y + 0.28 + k * 0.16);
          r(ctx, g.x - 4, g.y, 7, 1, "rgba(60,34,16,.13)");
        }
        const seam = P(v, x + ((y % 2) * 2 + 0.5) / 2, y);
        line(ctx, seam.x, seam.y, seam.x - 16, seam.y + 8, "rgba(52,30,15,.22)", 1);
        line(ctx, top.x, top.y, right.x, right.y, "rgba(255,255,255,.07)", 1);
        line(ctx, left.x, left.y, bottom.x, bottom.y, "rgba(52,30,15,.16)", 1);
      } else {
        // alfombra: mullido irregular, sin juntas
        if ((x * 3 + y * 5) % 4 === 0) {
          r(ctx, top.x - 5, top.y + 8, 3, 1, "rgba(255,255,255,.05)");
        }
        if ((x * 11 + y * 7) % 9 === 0) {
          r(ctx, top.x + 2, top.y + 6, 2, 2, darken(c, 0.12));
        }
      }
    }
  }

  if (pattern !== "carpet") {
    for (let i = 0; i <= v.w; i++) {
      const a = P(v, i, 0);
      const b = P(v, i, v.h);
      line(ctx, a.x, a.y, b.x, b.y, f.line);
    }
    for (let j = 0; j <= v.h; j++) {
      const a = P(v, 0, j);
      const b = P(v, v.w, j);
      line(ctx, a.x, a.y, b.x, b.y, f.line);
    }
  }

  // borde frontal de la tarima
  const e1 = P(v, v.w, 0);
  const e2 = P(v, v.w, v.h);
  const e3 = P(v, 0, v.h);
  line(ctx, e1.x, e1.y, e2.x, e2.y, f.trim ?? darken(f.base, 0.4), 3);
  line(ctx, e2.x, e2.y, e3.x, e3.y, f.trim ?? darken(f.base, 0.4), 3);

  // canto de la plataforma: da volumen a la sala como en Habbo
  const D = 11;
  poly(
    ctx,
    [
      [e1.x, e1.y],
      [e2.x, e2.y],
      [e2.x, e2.y + D],
      [e1.x, e1.y + D]
    ],
    darken(f.trim ?? f.base, 0.34)
  );
  poly(
    ctx,
    [
      [e2.x, e2.y],
      [e3.x, e3.y],
      [e3.x, e3.y + D],
      [e2.x, e2.y + D]
    ],
    darken(f.trim ?? f.base, 0.46)
  );
  line(ctx, e1.x, e1.y + D, e2.x, e2.y + D, darken(f.base, 0.62), 1);
  line(ctx, e2.x, e2.y + D, e3.x, e3.y + D, darken(f.base, 0.62), 1);
  line(ctx, e1.x, e1.y + 1, e2.x, e2.y + 1, "rgba(255,255,255,.16)", 1);
  line(ctx, e2.x, e2.y + 1, e3.x, e3.y + 1, "rgba(255,255,255,.09)", 1);
}

/** Sombra que proyectan las paredes sobre el suelo. */
export function paintWallShadow(ctx: Ctx, v: View) {
  ctx.save();
  ctx.globalAlpha = 0.17;
  poly(ctx, tilePoly(v, 0, 0, v.w, 0.55), "#2a1a10");
  poly(ctx, tilePoly(v, 0, 0, 0.55, v.h), "#2a1a10");
  ctx.globalAlpha = 0.12;
  poly(ctx, tilePoly(v, 0, 0, v.w, 0.22), "#1c120b");
  poly(ctx, tilePoly(v, 0, 0, 0.22, v.h), "#1c120b");
  ctx.restore();
}

/** Sombra de contacto de una pieza sobre el suelo. */
export function contactShadow(ctx: Ctx, v: View, x: number, y: number, w: number, d: number) {
  const pts = tilePoly(v, x, y, w, d);
  ctx.save();
  ctx.globalAlpha = 0.18;
  poly(ctx, pts, "#1a120c");
  ctx.restore();
}

/* ---------------------------- paredes ---------------------------- */
export interface WallPaint {
  left: string;
  right: string;
  stripe: string;
  trim: string;
  base: string;
  rail?: string;
}

export function wallQuad(
  v: View,
  side: "left" | "right",
  u0: number,
  u1: number,
  h0: number,
  h1: number
): [number, number][] {
  const a = side === "right" ? P(v, u0, 0) : P(v, 0, u0);
  const b = side === "right" ? P(v, u1, 0) : P(v, 0, u1);
  return [
    [a.x, a.y - h0],
    [b.x, b.y - h0],
    [b.x, b.y - h1],
    [a.x, a.y - h1]
  ];
}

export function paintWalls(ctx: Ctx, v: View, wp: WallPaint) {
  const A = P(v, 0, 0);
  const B = P(v, 0, v.h);
  const C = P(v, v.w, 0);

  // pared izquierda
  poly(
    ctx,
    [
      [A.x, A.y],
      [B.x, B.y],
      [B.x, B.y - WALL_H],
      [A.x, A.y - WALL_H]
    ],
    wp.left
  );
  // pared derecha
  poly(
    ctx,
    [
      [A.x, A.y],
      [C.x, C.y],
      [C.x, C.y - WALL_H],
      [A.x, A.y - WALL_H]
    ],
    wp.right
  );

  // papel tapiz: franjas verticales
  for (let u = 0.35; u < v.w; u += 0.9) {
    poly(ctx, wallQuad(v, "right", u, u + 0.055, 36, WALL_H - 8), wp.stripe);
  }
  for (let u = 0.35; u < v.h; u += 0.9) {
    poly(ctx, wallQuad(v, "left", u, u + 0.055, 36, WALL_H - 8), wp.stripe);
  }

  // luz ambiental: clara arriba, cálida sombra al pie
  const grad = ctx.createLinearGradient(0, A.y - WALL_H, 0, A.y);
  grad.addColorStop(0, "rgba(255,248,232,.10)");
  grad.addColorStop(0.5, "rgba(255,248,232,0)");
  grad.addColorStop(1, "rgba(38,20,10,.12)");
  ctx.save();
  ctx.fillStyle = grad;
  for (const side of ["right", "left"] as const) {
    const q = wallQuad(v, side, 0, side === "right" ? v.w : v.h, 0, WALL_H);
    ctx.beginPath();
    q.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // zócalo de madera
  poly(ctx, wallQuad(v, "right", 0, v.w, 0, 26), wp.base);
  poly(ctx, wallQuad(v, "left", 0, v.h, 0, 26), wp.base);
  poly(ctx, wallQuad(v, "right", 0, v.w, 25, 28), lighten(wp.base, 0.18));
  poly(ctx, wallQuad(v, "left", 0, v.h, 25, 28), lighten(wp.base, 0.12));
  // sombra de penetración en la pared
  poly(ctx, wallQuad(v, "right", 0, v.w, 26, 34), "rgba(40,22,12,.14)");
  poly(ctx, wallQuad(v, "left", 0, v.h, 26, 34), "rgba(40,22,12,.2)");

  // cornisa superior
  poly(ctx, wallQuad(v, "right", 0, v.w, WALL_H - 7, WALL_H), wp.trim);
  poly(ctx, wallQuad(v, "left", 0, v.h, WALL_H - 7, WALL_H), darken(wp.trim, 0.08));

  // grosor del muro visto desde arriba
  poly(ctx, wallQuad(v, "right", 0, v.w, WALL_H, WALL_H + 6), darken(wp.right, 0.3));
  poly(ctx, wallQuad(v, "left", 0, v.h, WALL_H, WALL_H + 6), darken(wp.left, 0.38));
  line(ctx, A.x, A.y - WALL_H - 6, B.x, B.y - WALL_H - 6, darken(wp.left, 0.45));
  line(ctx, A.x, A.y - WALL_H - 6, C.x, C.y - WALL_H - 6, darken(wp.right, 0.4));

  // encuentro de paredes y esquinas
  line(ctx, A.x, A.y, A.x, A.y - WALL_H, darken(wp.left, 0.35));
  line(ctx, A.x, A.y, B.x, B.y, darken(wp.left, 0.4));
  line(ctx, A.x, A.y, C.x, C.y, darken(wp.right, 0.4));
  line(ctx, B.x, B.y, B.x, B.y - WALL_H, darken(wp.left, 0.45));
  line(ctx, C.x, C.y, C.x, C.y - WALL_H, darken(wp.right, 0.45));
}

/* ---------------------------- volúmenes ---------------------------- */
export interface BoxPaint {
  top: string;
  left: string;
  right: string;
  outline?: string;
}

export function isoBox(
  ctx: Ctx,
  v: View,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  c: BoxPaint,
  z = 0,
  outline = true
) {
  const a = P(v, x, y);
  const b = P(v, x + w, y);
  const cc = P(v, x + w, y + d);
  const dd = P(v, x, y + d);
  const yBase = z;
  const yTop = z + h;

  const at = { x: a.x, y: a.y - yTop };
  const bt = { x: b.x, y: b.y - yTop };
  const ct = { x: cc.x, y: cc.y - yTop };
  const dt = { x: dd.x, y: dd.y - yTop };
  const cb = { x: cc.x, y: cc.y - yBase };
  const db = { x: dd.x, y: dd.y - yBase };
  const bb = { x: b.x, y: b.y - yBase };

  // cara izquierda (más oscura)
  poly(ctx, [[db.x, db.y], [cb.x, cb.y], [ct.x, ct.y], [dt.x, dt.y]], c.left);
  // cara derecha
  poly(ctx, [[cb.x, cb.y], [bb.x, bb.y], [bt.x, bt.y], [ct.x, ct.y]], c.right);
  // tapa
  poly(ctx, [[at.x, at.y], [bt.x, bt.y], [ct.x, ct.y], [dt.x, dt.y]], c.top);

  if (outline) {
    const o = c.outline ?? "rgba(28,20,16,.5)";
    polyLine(ctx, [[at.x, at.y], [bt.x, bt.y], [ct.x, ct.y], [dt.x, dt.y]], o);
    line(ctx, dt.x, dt.y, db.x, db.y, o);
    line(ctx, db.x, db.y, cb.x, cb.y, o);
    line(ctx, cb.x, cb.y, bb.x, bb.y, o);
    line(ctx, bb.x, bb.y, bt.x, bt.y, o);
    line(ctx, dt.x, dt.y, at.x, at.y, o);
    line(ctx, bt.x, bt.y, ct.x, ct.y, o);
    line(ctx, ct.x, ct.y, cb.x, cb.y, o);
  }
}

export function paintBox(
  ctx: Ctx,
  v: View,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  base: string,
  z = 0,
  outline = true
) {
  isoBox(
    ctx,
    v,
    x,
    y,
    w,
    d,
    h,
    {
      top: lighten(base, 0.14),
      left: darken(base, 0.24),
      right: darken(base, 0.06)
    },
    z,
    outline
  );
}

/** Elipse de luz cálida sobre el suelo. */
export function lightPool(ctx: Ctx, v: View, x: number, y: number, rx = 70, ry = 26, color = "255,206,130", alpha = 0.16) {
  const p = P(v, x, y);
  const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, rx);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(0.55, `rgba(${color},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ---------------------------- avatar ---------------------------- */
export interface AvStyle {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes?: string;
  accent?: string;
  /** Variante de peinado 0-3 (se deriva del id del agente). */
  style?: number;
}

export function drawHabbo(
  ctx: Ctx,
  x: number,
  y: number,
  st: AvStyle,
  frame = 0,
  flip = false,
  scale = 1.12
) {
  const O = "#181420";
  const shoes = st.shoes ?? "#241f2c";

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale * (flip ? -1 : 1), scale);

  // sombra
  ctx.fillStyle = "rgba(12,10,16,.3)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  const ob = (rx: number, ry: number, rw: number, rh: number, fill: string) => {
    r(ctx, rx - 1, ry - 1, rw + 2, rh + 2, O);
    r(ctx, rx, ry, rw, rh, fill);
  };

  const bob = frame === 1 || frame === 3 ? -1 : 0;
  const sw = frame === 1 ? 2 : frame === 3 ? -2 : 0;
  const arm = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const hairstyle = Math.abs(st.style ?? 0) % 4;
  const blink = Date.now() % 5200 < 130;

  // piernas
  ob(-6 + sw, -14, 4, 12, st.pants);
  ob(2 - sw, -14, 4, 12, st.pants);
  // zapatos
  r(ctx, -7 + sw, -3, 5, 3, shoes);
  r(ctx, 2 - sw, -3, 5, 3, shoes);

  // torso
  ob(-7, -30 + bob, 14, 16, st.shirt);
  if (st.accent) {
    r(ctx, -7, -30 + bob, 14, 2, st.accent);
    r(ctx, -2, -28 + bob, 4, 3, lighten(st.accent, 0.25));
  }
  // cinturón
  r(ctx, -7, -16 + bob, 14, 2, darken(st.pants, 0.08));

  // brazos (balanceo al caminar)
  ob(-10, -29 + bob - arm, 3, 10, st.shirt);
  ob(7, -29 + bob + arm, 3, 10, st.shirt);
  r(ctx, -10, -20 + bob - arm, 3, 3, st.skin);
  r(ctx, 7, -20 + bob + arm, 3, 3, st.skin);

  // cuello
  r(ctx, -2, -31 + bob, 4, 2, darken(st.skin, 0.18));

  // cabeza
  ob(-6, -43 + bob, 12, 12, st.skin);
  // pelo
  r(ctx, -7, -45 + bob, 14, 5, st.hair);
  r(ctx, -7, -41 + bob, 2, 6, st.hair);
  r(ctx, 5, -41 + bob, 2, 5, st.hair);
  r(ctx, -6, -41 + bob, 5, 2, st.hair);
  if (hairstyle === 1) {
    // melena larga
    r(ctx, -7, -40 + bob, 2, 9, st.hair);
    r(ctx, 5, -40 + bob, 2, 9, st.hair);
    r(ctx, -6, -32 + bob, 2, 2, darken(st.hair, 0.14));
    r(ctx, 4, -32 + bob, 2, 2, darken(st.hair, 0.14));
  } else if (hairstyle === 2) {
    // moño alto
    r(ctx, -2, -49 + bob, 6, 4, st.hair);
    r(ctx, -1, -50 + bob, 4, 2, lighten(st.hair, 0.22));
    r(ctx, -1, -38 + bob, 3, 1, lighten(st.hair, 0.1));
  } else if (hairstyle === 3) {
    // gorra
    r(ctx, -7, -44 + bob, 14, 2, lighten(st.hair, 0.14));
    r(ctx, -8, -42 + bob, 5, 2, st.hair);
    r(ctx, -1, -47 + bob, 3, 1, "rgba(255,255,255,.25)");
  }
  // ojos (con parpadeo)
  if (blink) {
    r(ctx, -3, -37 + bob, 2, 1, O);
    r(ctx, 2, -37 + bob, 2, 1, O);
  } else {
    r(ctx, -3, -38 + bob, 2, 2, O);
    r(ctx, 2, -38 + bob, 2, 2, O);
    r(ctx, -3, -38 + bob, 1, 1, "rgba(255,255,255,.65)");
    r(ctx, 2, -38 + bob, 1, 1, "rgba(255,255,255,.65)");
  }
  // boca
  r(ctx, -1, -34 + bob, 3, 1, darken(st.skin, 0.32));

  ctx.restore();
}

/** Avatar sentado (sofá, silla, taburete). La base y es el asiento. */
export function drawHabboSit(
  ctx: Ctx,
  x: number,
  y: number,
  st: AvStyle,
  flip = false,
  scale = 1.12
) {
  const O = "#181420";
  const shoes = st.shoes ?? "#241f2c";

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale * (flip ? -1 : 1), scale);

  // sombra sobre el asiento
  ctx.fillStyle = "rgba(12,10,16,.28)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const ob = (rx: number, ry: number, rw: number, rh: number, fill: string) => {
    r(ctx, rx - 1, ry - 1, rw + 2, rh + 2, O);
    r(ctx, rx, ry, rw, rh, fill);
  };

  // piernas colgando
  ob(-6, -9, 4, 9, st.pants);
  ob(2, -9, 4, 9, st.pants);
  r(ctx, -7, -2, 6, 3, shoes);
  r(ctx, 2, -2, 6, 3, shoes);

  // torso
  ob(-7, -27, 14, 18, st.shirt);
  if (st.accent) {
    r(ctx, -7, -27, 14, 2, st.accent);
    r(ctx, -2, -25, 4, 3, lighten(st.accent, 0.25));
  }

  // brazos apoyados
  ob(-10, -26, 3, 9, st.shirt);
  ob(7, -26, 3, 9, st.shirt);
  r(ctx, -10, -17, 3, 3, st.skin);
  r(ctx, 7, -17, 3, 3, st.skin);

  // cuello y cabeza
  r(ctx, -2, -28, 4, 2, darken(st.skin, 0.18));
  ob(-6, -39, 12, 11, st.skin);
  r(ctx, -7, -41, 14, 5, st.hair);
  r(ctx, -7, -37, 2, 6, st.hair);
  r(ctx, 5, -37, 2, 5, st.hair);
  r(ctx, -6, -37, 5, 2, st.hair);
  const hairstyle = Math.abs(st.style ?? 0) % 4;
  if (hairstyle === 1) {
    r(ctx, -7, -36, 2, 8, st.hair);
    r(ctx, 5, -36, 2, 8, st.hair);
  } else if (hairstyle === 2) {
    r(ctx, -2, -45, 6, 4, st.hair);
    r(ctx, -1, -46, 4, 2, lighten(st.hair, 0.22));
  } else if (hairstyle === 3) {
    r(ctx, -7, -40, 14, 2, lighten(st.hair, 0.14));
    r(ctx, -8, -38, 5, 2, st.hair);
  }
  const blink = Date.now() % 5200 < 130;
  if (blink) {
    r(ctx, -3, -34, 2, 1, O);
    r(ctx, 2, -34, 2, 1, O);
  } else {
    r(ctx, -3, -35, 2, 2, O);
    r(ctx, 2, -35, 2, 2, O);
    r(ctx, -3, -35, 1, 1, "rgba(255,255,255,.65)");
    r(ctx, 2, -35, 1, 1, "rgba(255,255,255,.65)");
  }
  r(ctx, -1, -31, 3, 1, darken(st.skin, 0.32));

  ctx.restore();
}

export function nameTag(ctx: Ctx, x: number, y: number, text: string, color: string) {  const w = Math.round(text.length * 4.8 + 12);
  const h = 13;
  r(ctx, x - w / 2 + 1, y - h / 2 + 1, w, h, "rgba(6,10,16,.5)");
  r(ctx, x - w / 2, y - h / 2, w, h, "#0d1623");
  r(ctx, x - w / 2, y - h / 2, w, 1, "rgba(140,185,225,.25)");
  r(ctx, x - w / 2 + 3, y - 1, 3, 3, color);
  label(ctx, text, x - w / 2 + 9, y + 4, { size: 10, color: "#dbe9f7" });
}

export function glowDot(ctx: Ctx, x: number, y: number, color: string, t: number) {
  ctx.save();
  ctx.globalAlpha = 0.4 + Math.sin(t / 420) * 0.2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  r(ctx, x - 1, y - 1, 3, 3, color);
}

/** Rejilla de ayuda bajo el cursor. */
export function hoverTile(ctx: Ctx, v: View, x: number, y: number, color: string) {
  if (x < 0 || y < 0 || x >= v.w || y >= v.h) return;
  const pts = tilePoly(v, Math.floor(x), Math.floor(y));
  ctx.save();
  ctx.globalAlpha = 0.28;
  poly(ctx, pts, color);
  ctx.globalAlpha = 0.7;
  polyLine(ctx, pts, color, 1);
  ctx.restore();
}
