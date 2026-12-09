/* ============================================================
   Mobiliario estilo Habbo: volúmenes isométricos y decoración
   ============================================================ */
import { darken, lighten, line, poly, r, label, type Ctx } from "./iso";
import {
  DW,
  DH,
  P,
  WALL_H,
  contactShadow,
  isoBox,
  lightPool,
  paintBox,
  tilePoly,
  wallQuad,
  type View
} from "./habbo";

export interface Prop {
  kind: string;
  x: number;
  y: number;
  w?: number;
  d?: number;
  h?: number;
  z?: number;
  c?: string;
  c2?: string;
  solid?: boolean;
  action?: string;
  label?: string;
  rot?: boolean;
}

const DEFAULTS: Record<string, { w: number; d: number; h: number; solid: boolean }> = {
  desk: { w: 2, d: 1.1, h: 26, solid: true },
  counter: { w: 4, d: 1.15, h: 29, solid: true },
  chair: { w: 0.85, d: 0.85, h: 20, solid: false },
  officeChair: { w: 0.9, d: 0.9, h: 28, solid: false },
  stool: { w: 0.7, d: 0.7, h: 18, solid: false },
  sofa: { w: 3, d: 1.4, h: 30, solid: true },
  armchair: { w: 1.3, d: 1.3, h: 30, solid: true },
  table: { w: 2.4, d: 1.4, h: 24, solid: true },
  coffeeTable: { w: 1.8, d: 1.1, h: 12, solid: true },
  plant: { w: 0.7, d: 0.7, h: 42, solid: true },
  shelf: { w: 1.2, d: 0.7, h: 48, solid: true },
  cabinet: { w: 1.1, d: 0.8, h: 24, solid: true },
  printer: { w: 1.0, d: 0.8, h: 22, solid: true },
  watercooler: { w: 0.7, d: 0.7, h: 40, solid: true },
  boxes: { w: 1.0, d: 1.0, h: 22, solid: true },
  lamp: { w: 0.5, d: 0.5, h: 50, solid: false },
  camera: { w: 1.0, d: 1.0, h: 46, solid: false },
  rug: { w: 3, d: 5, h: 0, solid: false },
  monitor: { w: 1.0, d: 0.5, h: 13, solid: false },
  laptop: { w: 0.9, d: 0.7, h: 9, solid: false },
  computer: { w: 1.4, d: 0.8, h: 26, solid: true },
  bed: { w: 2.2, d: 1.5, h: 30, solid: true },
  wardrobe: { w: 1.6, d: 0.8, h: 60, solid: true },
  vendingMachine: { w: 1.0, d: 0.7, h: 50, solid: true },
  phone: { w: 0.6, d: 0.4, h: 24, solid: false },
  arcade: { w: 0.9, d: 0.8, h: 48, solid: true },
  papers: { w: 0.5, d: 0.5, h: 1, solid: false },
  vase: { w: 0.4, d: 0.4, h: 12, solid: false },
  coffeeCup: { w: 0.3, d: 0.3, h: 3, solid: false },
  book: { w: 0.5, d: 0.4, h: 3, solid: false }
};

export function propSize(p: Prop) {
  const d = DEFAULTS[p.kind] ?? { w: 1, d: 1, h: 16, solid: false };
  return {
    w: p.w ?? d.w,
    d: p.d ?? d.d,
    h: p.h ?? d.h,
    solid: p.solid ?? d.solid
  };
}

export function propDepth(p: Prop) {
  const s = propSize(p);
  return p.x + s.w / 2 + p.y + s.d / 2;
}

export function propBBox(v: View, p: Prop) {
  const s = propSize(p);
  const pts = tilePoly(v, p.x, p.y, s.w, s.d);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const z = (p.z ?? 0) + s.h;
  return {
    x0: Math.min(...xs) - 2,
    x1: Math.max(...xs) + 2,
    y0: Math.min(...ys) - z - 6,
    y1: Math.max(...ys) + 4
  };
}

/* ------------------------------ piezas ------------------------------ */
export function paintProp(ctx: Ctx, v: View, p: Prop, time = 0, lit = true) {
  const s = propSize(p);
  const x = p.x;
  const y = p.y;
  const w = s.w;
  const d = s.d;
  const h = s.h;
  const z = p.z ?? 0;
  const c = p.c ?? "#a9744a";
  const c2 = p.c2 ?? "#e8dcc2";

  switch (p.kind) {
    case "rug": {
      const pts = tilePoly(v, x, y, w, d);
      poly(ctx, pts, c);
      const inner = tilePoly(v, x + 0.18, y + 0.18, w - 0.36, d - 0.36);
      poly(ctx, inner, c2);
      const core = tilePoly(v, x + 0.5, y + 0.5, w - 1, d - 1);
      poly(ctx, core, c);
      // cenefa
      const hi = tilePoly(v, x + 0.32, y + 0.32, w - 0.64, d - 0.64);
      ctx.save();
      ctx.globalAlpha = 0.35;
      poly(ctx, hi, "#ffffff");
      ctx.restore();
      break;
    }

    case "desk": {
      contactShadow(ctx, v, x, y, w, d);
      const leg = darken(c, 0.42);
      paintBox(ctx, v, x + 0.06, y + 0.06, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.18, y + 0.06, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + 0.06, y + d - 0.18, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.18, y + d - 0.18, 0.12, 0.12, h - 3, leg);
      // panel frontal
      isoBox(ctx, v, x + 0.16, y + d - 0.14, w - 0.32, 0.1, h - 7, {
        top: darken(c, 0.15),
        left: darken(c, 0.28),
        right: darken(c, 0.12)
      }, 0);
      // cajonera
      isoBox(ctx, v, x + w - 0.55, y + 0.15, 0.42, d - 0.3, h - 4, {
        top: lighten(c, 0.06),
        left: darken(c, 0.2),
        right: darken(c, 0.02)
      }, 0);
      // tablero
      isoBox(ctx, v, x, y, w, d, 3, {
        top: lighten(c, 0.18),
        left: darken(c, 0.3),
        right: darken(c, 0.08)
      }, h - 3);
      break;
    }

    case "counter": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h - 3, c);
      // paneles del frente
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      for (let i = 1; i < Math.round(w / 1.1); i++) {
        r(ctx, i * 35, -h + 6, 1, h - 9, "rgba(30,20,14,.35)");
        r(ctx, i * 35 + 1, -h + 6, 1, h - 9, "rgba(255,240,220,.12)");
      }
      r(ctx, 4, -h + 4, w * 32 - 8, 1, "rgba(255,240,220,.3)");
      ctx.restore();
      // tapa
      isoBox(ctx, v, x - 0.04, y - 0.04, w + 0.08, d + 0.08, 3, {
        top: lighten(c2, 0.06),
        left: darken(c2, 0.22),
        right: darken(c2, 0.04)
      }, h - 3);
      // banda decorativa
      const band = isoBox;
      band(ctx, v, x + 0.04, y + d - 0.06, w - 0.08, 0.05, 2, {
        top: p.c2 ?? "#e8b04b",
        left: p.c2 ?? "#e8b04b",
        right: darken(p.c2 ?? "#e8b04b", 0.2)
      }, 5);
      break;
    }

    case "chair": {
      contactShadow(ctx, v, x, y, s.w, s.d);
      const leg = darken(c, 0.45);
      paintBox(ctx, v, x + 0.06, y + 0.06, 0.1, 0.1, 7, leg);
      paintBox(ctx, v, x + w - 0.16, y + 0.06, 0.1, 0.1, 7, leg);
      paintBox(ctx, v, x + 0.06, y + d - 0.16, 0.1, 0.1, 7, leg);
      paintBox(ctx, v, x + w - 0.16, y + d - 0.16, 0.1, 0.1, 7, leg);
      isoBox(ctx, v, x, y, w, d, 3, { top: lighten(c, 0.2), left: darken(c, 0.3), right: darken(c, 0.05) }, 7);
      isoBox(ctx, v, x, y, w, 0.12, 12, { top: lighten(c, 0.12), left: darken(c, 0.25), right: c }, 9);
      break;
    }

    case "officeChair": {
      contactShadow(ctx, v, x, y, s.w, s.d);
      paintBox(ctx, v, x + 0.1, y + 0.1, w - 0.2, d - 0.2, 2, "#22242e");
      paintBox(ctx, v, x + w / 2 - 0.06, y + d / 2 - 0.06, 0.12, 0.12, 7, "#3a3d4a");
      isoBox(ctx, v, x, y, w, d, 4, { top: lighten(c, 0.12), left: darken(c, 0.28), right: darken(c, 0.05) }, 8);
      isoBox(ctx, v, x, y, w, 0.14, 13, { top: lighten(c, 0.18), left: darken(c, 0.24), right: c }, 13);
      break;
    }

    case "stool": {
      contactShadow(ctx, v, x, y, s.w, s.d);
      paintBox(ctx, v, x + 0.1, y + 0.1, w - 0.2, d - 0.2, 10, darken(c, 0.3));
      isoBox(ctx, v, x, y, w, d, 3, { top: lighten(c, 0.16), left: darken(c, 0.3), right: c }, 10);
      break;
    }

    case "sofa":
    case "armchair": {
      contactShadow(ctx, v, x, y, w, d);
      // base
      paintBox(ctx, v, x, y, w, d, 8, darken(c, 0.28));
      // respaldo
      isoBox(ctx, v, x, y, w, 0.4, 18, {
        top: lighten(c, 0.12),
        left: darken(c, 0.22),
        right: darken(c, 0.05)
      }, 8);
      // asientos
      const seats = p.kind === "armchair" ? 1 : Math.max(1, Math.round(w / 1.2));
      const sw = (w - 0.3) / seats;
      for (let i = 0; i < seats; i++) {
        isoBox(ctx, v, x + 0.15 + i * sw, y + 0.45, sw - 0.06, d - 0.6, 4, {
          top: lighten(c, 0.22),
          left: darken(c, 0.12),
          right: lighten(c, 0.04)
        }, 8);
      }
      // brazos
      isoBox(ctx, v, x, y, 0.28, d, 14, { top: lighten(c, 0.16), left: darken(c, 0.3), right: darken(c, 0.06) }, 8);
      isoBox(ctx, v, x + w - 0.28, y, 0.28, d, 14, { top: lighten(c, 0.16), left: darken(c, 0.3), right: darken(c, 0.06) }, 8);
      break;
    }

    case "table":
    case "coffeeTable": {
      contactShadow(ctx, v, x, y, w, d);
      const leg = darken(c, 0.45);
      paintBox(ctx, v, x + 0.08, y + 0.08, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.2, y + 0.08, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + 0.08, y + d - 0.2, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.2, y + d - 0.2, 0.12, 0.12, h - 3, leg);
      isoBox(ctx, v, x, y, w, d, 3, { top: lighten(c, 0.2), left: darken(c, 0.3), right: darken(c, 0.06) }, h - 3);
      if (p.kind === "coffeeTable") {
        isoBox(ctx, v, x + 0.3, y + 0.3, 0.4, 0.3, 1, { top: "#f4f1e8", left: "#d9d3c4", right: "#e6e1d4" }, h);
        isoBox(ctx, v, x + 0.4, y + 0.4, 0.35, 0.28, 1, { top: p.c2 ?? "#d96bb1", left: p.c2 ?? "#d96bb1", right: "#b5548f" }, h + 1);
      }
      break;
    }

    case "plant": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x + 0.08, y + 0.08, w - 0.16, d - 0.16, 8, "#b5651d");
      isoBox(ctx, v, x + 0.05, y + 0.05, w - 0.1, d - 0.1, 2, {
        top: "#3b2b22",
        left: "#2a1e17",
        right: "#33241c"
      }, 8);
      const base = P(v, x + w / 2, y + d / 2);
      const by = base.y - 10;
      const bx = base.x;
      const s2 = h / 34;
      r(ctx, bx - 1, by - 12 * s2, 2, 14 * s2, "#2f6b3f");
      const leaf = (dx: number, dy: number, lw: number, lh: number, col: string) =>
        r(ctx, bx + dx * s2, by + dy * s2, lw * s2, lh * s2, col);
      leaf(-14, -20, 13, 8, "#2f7d4a");
      leaf(2, -23, 13, 8, "#2f7d4a");
      leaf(-17, -14, 12, 8, "#3aa765");
      leaf(6, -16, 12, 8, "#3aa765");
      leaf(-11, -27, 12, 9, "#4cc47a");
      leaf(0, -30, 11, 9, "#4cc47a");
      leaf(-6, -35, 10, 8, "#5fd88c");
      leaf(-20, -8, 9, 6, "#2f7d4a");
      leaf(11, -9, 9, 6, "#2f7d4a");
      break;
    }

    case "shelf": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h, c);
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      const sw = w * 32;
      for (let i = 1; i <= 3; i++) {
        r(ctx, 3, -(h * i) / 4, sw - 6, 2, darken(c, 0.42));
      }
      const cols = ["#c95f5f", "#4f8fd6", "#5fbf7a", "#e0b45a", "#b58cf0"];
      for (let row = 0; row < 3; row++) {
        const by = -(h * row) / 4 - 3;
        for (let i = 0; i < Math.floor(sw / 8); i++) {
          if ((i + row) % 4 === 0) continue;
          const bh = 6 + ((i * 3 + row) % 5);
          r(ctx, 5 + i * 8, by - bh, 6, bh, cols[(i + row) % cols.length]);
        }
      }
      ctx.restore();
      break;
    }

    case "cabinet": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h, c);
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      const sw = w * 32;
      for (let i = 1; i <= 2; i++) {
        r(ctx, 4, -i * (h / 3), sw - 8, 1, darken(c, 0.35));
        r(ctx, sw / 2 - 5, -i * (h / 3) + 4, 9, 2, lighten(c, 0.25));
      }
      ctx.restore();
      break;
    }

    case "printer": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h, c);
      isoBox(ctx, v, x + 0.12, y + 0.12, w - 0.24, d - 0.24, 3, {
        top: "#2c3140",
        left: "#1c2029",
        right: "#232833"
      }, h);
      r(ctx, P(v, x + 0.3, y + 0.3).x - 5, P(v, x + 0.3, y + 0.3).y - h - 8, 10, 5, "#f2efe4");
      r(ctx, P(v, x + 0.55, y + 0.2).x, P(v, x + 0.55, y + 0.2).y - h - 4, 4, 2, "#4fc27a");
      break;
    }

    case "watercooler": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x + 0.06, y + 0.06, w - 0.12, d - 0.12, 16, "#dfe6e9");
      const p = P(v, x + w / 2, y + d / 2);
      r(ctx, p.x - 8, p.y - 30, 16, 14, "#8fd8f0");
      r(ctx, p.x - 6, p.y - 29, 5, 11, "#c9eef8");
      r(ctx, p.x - 8, p.y - 32, 16, 3, "#5fa8cc");
      r(ctx, p.x - 4, p.y - 18, 8, 3, "#5a6673");
      r(ctx, p.x - 1, p.y - 15, 2, 4, "#4fc27a");
      break;
    }

    case "boxes": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, 12, c);
      paintBox(ctx, v, x + 0.15, y + 0.15, w - 0.3, d - 0.3, 7, lighten(c, 0.08));
      const p = P(v, x + w / 2, y + d / 2);
      r(ctx, p.x - 7, p.y - 10, 14, 2, darken(c, 0.35));
      r(ctx, p.x - 1, p.y - 14, 2, 10, darken(c, 0.35));
      break;
    }

    case "lamp": {
      contactShadow(ctx, v, x, y, 0.5, 0.5);
      const p = P(v, x + w / 2, y + d / 2);
      paintBox(ctx, v, x + 0.18, y + 0.18, 0.22, 0.22, 2, "#2b2f3c");
      r(ctx, p.x, p.y - 40, 2, 39, "#3a4050");
      if (lit) {
        r(ctx, p.x - 10, p.y - 52, 20, 9, "#f0c24b");
        r(ctx, p.x - 8, p.y - 50, 16, 5, "#ffe9a0");
        r(ctx, p.x - 4, p.y - 43, 8, 2, "#ffe9a0");
        lightPool(ctx, v, x + 0.3, y + 0.6, 64, 24, "255,205,120", 0.22);
      } else {
        r(ctx, p.x - 10, p.y - 52, 20, 9, "#4b5160");
        r(ctx, p.x - 8, p.y - 50, 16, 5, "#333948");
      }
      break;
    }

    case "camera": {
      contactShadow(ctx, v, x, y, 0.8, 0.8);
      const p = P(v, x + w / 2, y + d / 2);
      line(ctx, p.x, p.y, p.x - 12, p.y + 2, "#2a2f3e", 2);
      line(ctx, p.x, p.y, p.x + 12, p.y + 2, "#2a2f3e", 2);
      line(ctx, p.x, p.y, p.x, p.y + 4, "#2a2f3e", 2);
      r(ctx, p.x - 1, p.y - 34, 2, 34, "#3a4050");
      r(ctx, p.x - 10, p.y - 44, 20, 12, "#2a2f3e");
      r(ctx, p.x - 7, p.y - 41, 8, 6, "#6fe3ff");
      r(ctx, p.x + 4, p.y - 42, 5, 5, "#4a5162");
      r(ctx, p.x - 12, p.y - 40, 3, 6, "#2a2f3e");
      break;
    }

    case "monitor": {
      const zz = z;
      paintBox(ctx, v, x + 0.32, y + 0.2, 0.3, 0.16, 3, "#262b38", zz);
      paintBox(ctx, v, x + 0.42, y + 0.2, 0.12, 0.12, 6, "#262b38", zz + 3);
      isoBox(ctx, v, x, y, 1.0, 0.16, 10, {
        top: "#343a4a",
        left: "#22262f",
        right: "#2b3040"
      }, zz + 8);
      // pantalla
      const p1 = P(v, x + 0.06, y + 0.15);
      const p2 = P(v, x + 0.94, y + 0.15);
      const top = zz + 17;
      const bot = zz + 9;
      poly(ctx, [[p1.x, p1.y - top], [p2.x, p2.y - top], [p2.x, p2.y - bot], [p1.x, p1.y - bot]], p.c2 ?? "#6fe3ff");
      ctx.save();
      ctx.globalAlpha = 0.5;
      r(ctx, p1.x + 3, p1.y - top + 2, 8, 1, "#ffffff");
      r(ctx, p1.x + 3, p1.y - top + 4, 13, 1, "#ffffff");
      r(ctx, p1.x + 3, p1.y - top + 6, 6, 1, "#ffffff");
      ctx.restore();
      break;
    }

    case "laptop": {
      const zz = z;
      isoBox(ctx, v, x, y + d - 0.18, w, 0.18, 1, {
        top: "#3a4152",
        left: "#2b3040",
        right: "#333a49"
      }, zz);
      isoBox(ctx, v, x, y, w, 0.12, 8, {
        top: "#3a4152",
        left: "#22262f",
        right: "#2b3040"
      }, zz + 1);
      const p1 = P(v, x + 0.06, y + 0.13);
      const p2 = P(v, x + w - 0.06, y + 0.13);
      poly(
        ctx,
        [[p1.x, p1.y - zz - 9], [p2.x, p2.y - zz - 9], [p2.x, p2.y - zz - 3], [p1.x, p1.y - zz - 3]],
        p.c2 ?? "#8fe9ff"
      );
      break;
    }

    case "computer": {
      contactShadow(ctx, v, x, y, w, d);
      const leg = darken(c, 0.42);
      paintBox(ctx, v, x + 0.06, y + 0.06, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.18, y + 0.06, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + 0.06, y + d - 0.18, 0.12, 0.12, h - 3, leg);
      paintBox(ctx, v, x + w - 0.18, y + d - 0.18, 0.12, 0.12, h - 3, leg);
      isoBox(ctx, v, x + 0.16, y + d - 0.14, w - 0.32, 0.1, h - 7, {
        top: darken(c, 0.15),
        left: darken(c, 0.28),
        right: darken(c, 0.12)
      }, 0);
      isoBox(ctx, v, x + w - 0.55, y + 0.15, 0.42, d - 0.3, h - 4, {
        top: lighten(c, 0.06),
        left: darken(c, 0.2),
        right: darken(c, 0.02)
      }, 0);
      isoBox(ctx, v, x, y, w, d, 3, {
        top: lighten(c, 0.18),
        left: darken(c, 0.3),
        right: darken(c, 0.08)
      }, h - 3);
      // monitor integrado
      const m = P(v, x + w / 2 - 0.2, y + 0.15);
      isoBox(ctx, v, x + w / 2 - 0.5, y, 1.0, 0.5, 10, {
        top: "#343a4a",
        left: "#22262f",
        right: "#2b3040"
      }, h - 3);
      poly(ctx, [
        [m.x, m.y - h + 10],
        [m.x + 32, m.y - h + 10],
        [m.x + 32, m.y - h + 3],
        [m.x, m.y - h + 3]
      ], p.c2 ?? "#8fe9ff");
      r(ctx, m.x + 4, m.y - h + 6, 6, 1, "#ffffff");
      r(ctx, m.x + 4, m.y - h + 8, 12, 1, "#ffffff");
      break;
    }

    case "bed": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, 8, darken(c, 0.28));
      isoBox(ctx, v, x, y, w, 0.5, 20, {
        top: lighten(c, 0.12),
        left: darken(c, 0.22),
        right: darken(c, 0.05)
      }, 8);
      isoBox(ctx, v, x + 0.2, y + 0.2, w - 0.4, d - 0.4, 6, {
        top: c2 ?? "#e8b04b",
        left: darken(c2 ?? "#e8b04b", 0.2),
        right: c2 ?? "#e8b04b"
      }, 14);
      isoBox(ctx, v, x + 0.2, y + d - 0.5, w - 0.4, 0.5, 4, {
        top: darken(c, 0.1),
        left: darken(c, 0.3),
        right: darken(c, 0.05)
      }, 14);
      break;
    }

    case "wardrobe": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h, c);
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      const sw = w * 32;
      for (let i = 1; i <= 2; i++) {
        r(ctx, 4, -i * (h / 3), sw - 8, 1, darken(c, 0.35));
      }
      r(ctx, sw / 2 - 6, -(h / 3) + 4, 10, 3, lighten(c, 0.25));
      ctx.restore();
      break;
    }

    case "vendingMachine": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h, c);
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      const sw = w * 32;
      // cristal
      r(ctx, 8, -h + 10, sw - 16, h - 20, "rgba(200,220,255,.35)");
      r(ctx, 8, -h + 10, sw - 16, 1, "rgba(100,140,180,.6)");
      // productos
      const cols = ["#e85d75", "#f0c24b", "#4fc27a", "#8fd8f0"];
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 4; i++) {
          r(ctx, 12 + i * 22, -h + 14 + row * (h / 4), 14, 10, cols[(i + row) % cols.length]);
        }
      }
      // botones
      r(ctx, sw - 14, -h + 20, 6, 6, "#2a2f3e");
      r(ctx, sw - 14, -h + 28, 6, 6, "#2a2f3e");
      r(ctx, sw - 14, -h + 36, 6, 6, "#2a2f3e");
      ctx.restore();
      break;
    }

    case "phone": {
      const pp = P(v, x + 0.2, y + 0.2);
      r(ctx, pp.x, pp.y - z - 10, 10, 10, "#d0d5dd");
      r(ctx, pp.x + 1, pp.y - z - 9, 8, 8, "#f8fafc");
      r(ctx, pp.x + 3, pp.y - z - 7, 4, 4, "#6b7280");
      r(ctx, pp.x - 2, pp.y - z - 14, 2, 6, "#9ca3af");
      r(ctx, pp.x + 10, pp.y - z - 14, 2, 6, "#9ca3af");
      break;
    }

    case "arcade": {
      contactShadow(ctx, v, x, y, w, d);
      paintBox(ctx, v, x, y, w, d, h - 10, c);
      const dd = P(v, x, y + d);
      ctx.save();
      ctx.translate(Math.round(dd.x), Math.round(dd.y));
      ctx.transform(1, 0.5, 0, 1, 0, 0);
      const sw = w * 32;
      r(ctx, 6, -h + 16, sw - 12, h - 22, "#1a1a2e");
      r(ctx, 8, -h + 14, sw - 16, h - 26, "#000");
      // pantalla
      r(ctx, 10, -h + 12, sw - 20, h - 30, "#10b981");
      r(ctx, 12, -h + 10, sw - 24, h - 34, "#059669");
      r(ctx, sw / 2 - 4, -h + 40, 8, 4, "#f8fafc");
      // joystick
      r(ctx, 16, -h + 60, 6, 6, "#374151");
      r(ctx, sw - 22, -h + 60, 6, 6, "#374151");
      ctx.restore();
      break;
    }

    case "papers": {
      const pp = P(v, x + 0.2, y + 0.2);
      r(ctx, pp.x, pp.y - z - 2, 12, 2, "#f4f1e8");
      r(ctx, pp.x + 2, pp.y - z - 4, 10, 2, "#e6e2d6");
      r(ctx, pp.x + 1, pp.y - z - 6, 8, 2, "#f4f1e8");
      r(ctx, pp.x + 2, pp.y - z - 5, 5, 1, "#b9b2a2");
      break;
    }

    case "coffeeCup": {
      const pp = P(v, x + 0.2, y + 0.2);
      r(ctx, pp.x, pp.y - z - 4, 6, 4, "#f2ede3");
      r(ctx, pp.x + 6, pp.y - z - 3, 1, 2, "#f2ede3");
      r(ctx, pp.x + 1, pp.y - z - 3, 4, 1, "#6b4326");
      break;
    }

    case "book": {
      const pp = P(v, x + 0.2, y + 0.2);
      r(ctx, pp.x, pp.y - z - 3, 11, 3, p.c ?? "#c95f5f");
      r(ctx, pp.x + 1, pp.y - z - 2, 9, 1, lighten(p.c ?? "#c95f5f", 0.3));
      break;
    }

    case "vase": {
      const pp = P(v, x + 0.2, y + 0.2);
      r(ctx, pp.x, pp.y - z - 7, 6, 7, p.c ?? "#6fae9a");
      r(ctx, pp.x + 1, pp.y - z - 6, 2, 5, lighten(p.c ?? "#6fae9a", 0.3));
      r(ctx, pp.x + 2, pp.y - z - 14, 1, 8, "#3a7a52");
      r(ctx, pp.x - 1, pp.y - z - 16, 4, 4, p.c2 ?? "#d96bb1");
      r(ctx, pp.x + 4, pp.y - z - 15, 4, 4, p.c2 ?? "#f0c24b");
      break;
    }

    default:
      paintBox(ctx, v, x, y, w, d, h, c, z);
  }
  void time;
}

/* ------------------------- decoración de pared ------------------------- */
export interface WallDecor {
  kind: string;
  side: "left" | "right";
  u0: number;
  u1: number;
  h0: number;
  h1: number;
  text?: string;
  sub?: string;
  accent?: string;
  action?: string;
  items?: string[];
}

export function wallDecorBBox(v: View, d: WallDecor) {
  const pts = wallQuad(v, d.side, d.u0, d.u1, d.h0, d.h1);
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  return {
    x0: Math.min(...xs) - 2,
    x1: Math.max(...xs) + 2,
    y0: Math.min(...ys) - 2,
    y1: Math.max(...ys) + 2
  };
}

function wallText(
  ctx: Ctx,
  v: View,
  side: "left" | "right",
  u: number,
  height: number,
  text: string,
  size: number,
  color: string,
  font = '"VT323", monospace'
) {
  const p = side === "right" ? P(v, u, 0) : P(v, 0, u);
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y - height));
  ctx.transform(side === "right" ? 1 : -1, 0.5, 0, 1, 0, 0);
  label(ctx, text, 0, 0, { size, color, font });
  ctx.restore();
}

export function paintWallDecor(ctx: Ctx, v: View, d: WallDecor, time = 0) {
  const quad = wallQuad(v, d.side, d.u0, d.u1, d.h0, d.h1);
  const side = d.side;
  const accent = d.accent ?? "#e8b04b";

  switch (d.kind) {
    case "window": {
      ctx.save();
      poly(ctx, quad, "#2a3346");
      const inner = wallQuad(v, side, d.u0 + 0.08, d.u1 - 0.08, d.h0 + 4, d.h1 - 4);
      ctx.beginPath();
      inner.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.closePath();
      ctx.clip();
      const p0 = side === "right" ? P(v, d.u0, 0) : P(v, 0, d.u0);
      const p1 = side === "right" ? P(v, d.u1, 0) : P(v, 0, d.u1);
      const g = ctx.createLinearGradient(p0.x, p0.y - d.h1, p1.x, p1.y - d.h0);
      g.addColorStop(0, "#8fd8f0");
      g.addColorStop(0.55, "#b8e6f7");
      g.addColorStop(1, "#e8f6fd");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, DW, DH);
      // silueta de ciudad dentro del marco
      const xs = quad.map((q) => q[0]);
      const ys = quad.map((q) => q[1]);
      const wx0 = Math.min(...xs);
      const wx1 = Math.max(...xs);
      const wtop = Math.min(...ys);
      const wbot = Math.max(...ys);
      const wh = Math.max(20, wbot - wtop);
      // sol
      r(ctx, wx1 - 20, wtop + 8, 7, 7, "rgba(255,246,205,.85)");
      // nubes
      r(ctx, wx0 + 10, wtop + 12, 18, 3, "rgba(255,255,255,.6)");
      r(ctx, wx0 + 16, wtop + 16, 12, 2, "rgba(255,255,255,.4)");
      // suelo / parque
      r(ctx, wx0, wbot - wh * 0.2, wx1 - wx0, wh * 0.2, "rgba(110,155,130,.42)");
      const count = Math.max(3, Math.floor((wx1 - wx0) / 17));
      const bw = (wx1 - wx0) / count;
      for (let i = 0; i < count; i++) {
        const bh = wh * (0.16 + (((i * 37) % 42) / 100));
        const bx = wx0 + i * bw + 1;
        r(ctx, bx, wbot - bh, Math.max(3, bw - 2), bh, "rgba(105,145,175,.55)");
        for (let yy = wbot - bh + 4; yy < wbot - 3; yy += 6) {
          for (let xx = bx + 2; xx < bx + bw - 3; xx += 5) {
            r(ctx, xx, yy, 2, 2, "rgba(246,252,255,.55)");
          }
        }
      }
      ctx.restore();
      // marco
      poly(ctx, wallQuad(v, side, d.u0, d.u0 + 0.06, d.h0, d.h1), "#3a2c22");
      poly(ctx, wallQuad(v, side, d.u1 - 0.06, d.u1, d.h0, d.h1), "#3a2c22");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h1, d.h1 + 4), "#4a382a");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0 - 2, d.h0), "#4a382a");
      // parteluz
      const um = (d.u0 + d.u1) / 2;
      poly(ctx, wallQuad(v, side, um - 0.03, um + 0.03, d.h0, d.h1), "#4a382a");
      // alféizar
      const al = wallQuad(v, side, d.u0 - 0.04, d.u1 + 0.04, d.h0 - 5, d.h0);
      poly(ctx, al, lighten("#3a2c22", 0.2));
      break;
    }

    case "art": {
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h1), "#3a2c22");
      poly(ctx, wallQuad(v, side, d.u0 + 0.05, d.u1 - 0.05, d.h0 + 4, d.h1 - 4), "#d9c9a8");
      const pts = wallQuad(v, side, d.u0 + 0.1, d.u1 - 0.1, d.h0 + 7, d.h1 - 7);
      const mid = (pts[0][0] + pts[1][0]) / 2;
      const midY = (pts[0][1] + pts[2][1]) / 2;
      if (accent) {
        poly(ctx, pts, accent);
        r(ctx, mid - ((pts[1][0] - pts[0][0]) / 2) * 0.6, midY - 6, 7, 7, "#ffe9a0");
        const baseY = Math.max(pts[0][1], pts[3][1]);
        poly(
          ctx,
          [
            [pts[3][0], pts[3][1]],
            [mid, baseY - 14],
            [pts[2][0], pts[2][1]]
          ],
          darken(accent, 0.35)
        );
        void baseY;
      }
      break;
    }

    case "sign": {
      poly(ctx, wallQuad(v, side, d.u0 - 0.05, d.u1 + 0.05, d.h0 - 3, d.h1 + 2), "#0b1119");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h1), "#161f2f");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h0 + 3), accent);
      // marca
      const mark = wallQuad(v, side, d.u0 + 0.12, d.u0 + 0.55, d.h1 - 22, d.h1 - 8);
      poly(ctx, mark, "#6fe3ff");
      const markIn = wallQuad(v, side, d.u0 + 0.18, d.u0 + 0.49, d.h1 - 19, d.h1 - 11);
      poly(ctx, markIn, "#161f2f");
      if (side === "right") {
        const chars = Math.max(1, (d.text ?? "PIXELWORKS").length);
        const span = (d.u1 - d.u0 - 0.85) * 35.8;
        const size = Math.max(6, Math.min(13, Math.floor(span / chars)));
        const subSize = Math.max(6, Math.min(9, Math.floor(span / Math.max(1, (d.sub ?? "AGENCIA DE IA CREATIVA").length * 0.62))));
        wallText(ctx, v, side, d.u0 + 0.62, (d.h0 + d.h1) / 2 + 3, d.text ?? "PIXELWORKS", size, "#f2fbff", '"Press Start 2P", monospace');
        wallText(ctx, v, side, d.u0 + 0.64, (d.h0 + d.h1) / 2 - 12, d.sub ?? "AGENCIA DE IA CREATIVA", subSize, "#8fd8f0");
      } else {
        // en la pared izquierda el texto se refleja: usamos barras
        for (let i = 0; i < 7; i++) {
          poly(ctx, wallQuad(v, side, d.u0 + 0.8 + i * 0.28, d.u0 + 0.98 + i * 0.28, d.h1 - 18, d.h1 - 12), "#e8f6ff");
        }
      }
      break;
    }

    case "board": {
      poly(ctx, wallQuad(v, side, d.u0 - 0.04, d.u1 + 0.04, d.h0 - 3, d.h1 + 3), "#3a2c22");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h1), "#efe9d8");
      const cols = d.items ?? ["#e85d75", "#f0c24b", "#5bc0be", "#a06cd5", "#8fd8f0", "#f2a65a"];
      const colsN = 4;
      const span = (d.u1 - d.u0 - 0.3) / colsN;
      for (let i = 0; i < colsN; i++) {
        for (let j = 0; j < 2; j++) {
          poly(
            ctx,
            wallQuad(
              v,
              side,
              d.u0 + 0.15 + i * span,
              d.u0 + 0.15 + i * span + span * 0.7,
              d.h1 - 10 - j * 30,
              d.h1 - 28 - j * 30
            ),
            cols[(i + j * 2) % cols.length]
          );
        }
      }
      if (d.text && side === "right") {
        wallText(ctx, v, side, d.u0 + 0.2, d.h0 + 8, d.text, 9, "#5a5044");
      }
      break;
    }

    case "clock": {
      const cx = (quad[0][0] + quad[1][0]) / 2;
      const cy = (quad[0][1] + quad[3][1]) / 2;
      const rad = Math.min(Math.abs(quad[1][0] - quad[0][0]) / 2, Math.abs(quad[0][1] - quad[3][1]) / 2) - 1;
      r(ctx, cx - rad, cy - rad, rad * 2, rad * 2, "#2a2f3e");
      r(ctx, cx - rad + 2, cy - rad + 2, rad * 2 - 4, rad * 2 - 4, "#f4f1e8");
      const ang = time / 9000;
      line(ctx, cx, cy, cx, cy - rad + 5, "#2a2f3e", 2);
      line(ctx, cx, cy, cx + Math.cos(ang) * (rad - 6), cy + Math.sin(ang) * (rad - 6), "#c05555", 1);
      r(ctx, cx - 1, cy - 1, 3, 3, "#2a2f3e");
      break;
    }

    case "elevator": {
      const um = (d.u0 + d.u1) / 2;
      // marco exterior metálico
      poly(ctx, wallQuad(v, side, d.u0 - 0.16, d.u1 + 0.16, d.h0 - 2, d.h1 + 18), "#242c3b");
      poly(ctx, wallQuad(v, side, d.u0 - 0.1, d.u1 + 0.1, d.h0, d.h1 + 14), "#3a4557");
      // cabina
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h1), "#8c9bab");
      // puertas correderas
      poly(ctx, wallQuad(v, side, d.u0 + 0.08, um - 0.04, d.h0 + 2, d.h1 - 2), "#7b8b9c");
      poly(ctx, wallQuad(v, side, um + 0.04, d.u1 - 0.08, d.h0 + 2, d.h1 - 2), "#8595a6");
      poly(ctx, wallQuad(v, side, um - 0.03, um + 0.03, d.h0 + 2, d.h1 - 2), "#3c4858");
      // junta inferior y líneas de las puertas
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h0 + 3), "#4a5666");
      for (let hh = 14; hh < d.h1 - 8; hh += 10) {
        poly(ctx, wallQuad(v, side, d.u0 + 0.1, d.u1 - 0.1, hh, hh + 1), "rgba(40,52,68,.45)");
      }
      // brillos verticales
      poly(ctx, wallQuad(v, side, d.u0 + 0.14, d.u0 + 0.23, d.h0 + 5, d.h1 - 8), "rgba(255,255,255,.2)");
      poly(ctx, wallQuad(v, side, um + 0.1, um + 0.16, d.h0 + 5, d.h1 - 8), "rgba(255,255,255,.12)");
      // cabecera con indicador
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h1 + 4, d.h1 + 13), "#151d2a");
      poly(ctx, wallQuad(v, side, um - 0.28, um + 0.28, d.h1 + 6, d.h1 + 11), "#0b2a2c");
      const on = Math.sin(time / 700) > 0;
      poly(ctx, wallQuad(v, side, um - 0.16, um + 0.16, d.h1 + 6.5, d.h1 + 10.5), on ? "#6fe3ff" : "#2b6b80");
      // botonera
      const pup = side === "right" ? d.u1 + 0.22 : d.u0 - 0.3;
      poly(ctx, wallQuad(v, side, pup, pup + 0.16, 40, 54), "#1d2433");
      const bp = P(v, side === "right" ? pup + 0.08 : 0, side === "right" ? 0 : pup + 0.08);
      r(ctx, bp.x - 2, bp.y - 51, 4, 4, "#6fe3ff");
      r(ctx, bp.x - 2, bp.y - 45, 4, 4, "#e8b04b");
      break;
    }

    case "door": {
      poly(ctx, wallQuad(v, side, d.u0 - 0.08, d.u1 + 0.08, d.h0, d.h1 + 6), "#4a382a");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h1), "#6b4326");
      poly(ctx, wallQuad(v, side, d.u0 + 0.06, d.u1 - 0.06, d.h0 + 3, d.h1 - 4), "#7d5232");
      const pan = wallQuad(v, side, d.u0 + 0.14, d.u1 - 0.14, d.h0 + 10, d.h1 - 12);
      poly(ctx, pan, "#6b4326");
      // pomo
      const hp = side === "right" ? P(v, d.u1 - 0.2, 0) : P(v, 0, d.u1 - 0.2);
      r(ctx, hp.x - 1, hp.y - 34, 3, 3, "#e8b04b");
      // cartel salida
      poly(ctx, wallQuad(v, side, d.u0 + 0.15, d.u1 - 0.15, d.h1 + 14, d.h1 + 8), "#153a2a");
      if (side === "right") {
        wallText(ctx, v, side, d.u0 + 0.25, d.h1 + 10, "SALIDA", 8, "#8ff0b8");
      }
      break;
    }

    case "neon": {
      const col = d.accent ?? "#d96bb1";
      const pts = wallQuad(v, side, d.u0, d.u1, d.h0, d.h1);
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(time / 520) * 0.06;
      poly(ctx, pts, col);
      ctx.restore();
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0 + 1, d.h0 + 3), col);
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h1 - 3, d.h1 - 1), col);
      if (side === "right" && d.text) {
        wallText(ctx, v, side, d.u0 + 0.12, d.h0 + 14, d.text, 11, "#eafaff", '"Press Start 2P", monospace');
      }
      break;
    }

    case "shelf": {
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0, d.h0 + 5), "#6b4326");
      poly(ctx, wallQuad(v, side, d.u0, d.u1, d.h0 + 5, d.h0 + 7), "#8a5a3a");
      const cols = d.items ?? ["#c95f5f", "#4f8fd6", "#5fbf7a", "#e0b45a", "#b58cf0"];
      for (let i = 0; i < 7; i++) {
        poly(
          ctx,
          wallQuad(v, side, d.u0 + 0.1 + i * 0.12, d.u0 + 0.19 + i * 0.12, d.h0 + 7, d.h0 + 25 + (i % 3) * 4),
          cols[i % cols.length]
        );
      }
      break;
    }

    default:
      break;
  }
  void WALL_H;
}
