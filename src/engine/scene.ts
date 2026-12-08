import {
  BX,
  BW,
  DXF,
  FLOORS,
  KX,
  KY,
  darken,
  drawPerson,
  label,
  lighten,
  r,
  type Ctx,
  type PersonStyle
} from "./iso";
import { PLACED, roomById, type PlacedRoom } from "./building";
import type { AgentDef, AgentStatus } from "../types";
import { STATUS_LABEL } from "../data/content";

export interface AvatarState {
  x: number;
  v: number;
  floor: number;
  dir: 1 | -1;
  moving: boolean;
}

export interface AgentHit {
  id: string;
  x: number;
  y: number;
}

export const AGENT_SPOT: Record<string, { room: string; u: number; v: number }> = {
  luna: { room: "produccion", u: 154, v: 20 },
  max: { room: "informes", u: 100, v: 18 },
  alex: { room: "agentes", u: 22, v: 20 },
  nova: { room: "direccion", u: 152, v: 22 }
};

export const AVATAR_STYLE: PersonStyle = {
  skin: "#f2c9a0",
  hair: "#2b2338",
  shirt: "#2f6f9e",
  pants: "#2b3245",
  shoes: "#1d2433",
  accent: "#6fe3ff"
};

export const STATUS_COLOR: Record<AgentStatus, string> = {
  trabajando: "#4fc27a",
  pensando: "#f0c24b",
  reunion: "#b58cf0",
  esperando: "#93a4bb",
  aprobacion: "#e8784b",
  completado: "#4ad6c2"
};

export function floorTop(floor: number) {
  return FLOORS[Math.max(0, Math.min(3, floor))];
}

export function floorY(floor: number) {
  return floorTop(floor).y1 - 4;
}

export function avatarScreen(a: { x: number; v: number; floor: number }) {
  return { x: a.x + a.v * KX, y: floorY(a.floor) - a.v * KY };
}

export function floorFromY(y: number): number | null {
  for (let f = 0; f < 4; f++) {
    const b = FLOORS[f];
    if (y >= b.y0 - 8 && y <= b.y1 + 4) return f;
  }
  return null;
}

export function roomAt(floor: number, x: number): PlacedRoom | null {
  if (floor === 0) return roomById("recepcion") ?? null;
  const rooms = PLACED.filter((rm) => rm.floor === floor);
  let found = rooms[0] ?? null;
  for (const rm of rooms) {
    if (x >= rm.x - 2) found = rm;
  }
  return found;
}

export function agentScreen(a: AgentDef): { x: number; y: number } | null {
  const spot = AGENT_SPOT[a.id];
  if (!spot) return null;
  const rm = roomById(spot.room) ?? roomById(a.roomId);
  if (!rm) return null;
  return { x: rm.x + spot.u + spot.v * KX, y: rm.floorY - spot.v * KY };
}

function pill(
  ctx: Ctx,
  cx: number,
  cy: number,
  text: string,
  color: string,
  size = 10
) {
  const w = Math.round(text.length * size * 0.52 + 16);
  const h = size + 7;
  r(ctx, cx - w / 2 + 1, cy - h / 2 + 1, w, h, "rgba(8,12,20,.55)");
  r(ctx, cx - w / 2, cy - h / 2, w, h, "#0e1624");
  r(ctx, cx - w / 2, cy - h / 2, w, 1, "rgba(130,170,210,.25)");
  r(ctx, cx - w / 2 + 3, cy - 1, 3, 3, color);
  label(ctx, text, cx - w / 2 + 9, cy + size * 0.38, {
    size,
    color: "#dce8f5"
  });
}

export function drawStatusTag(ctx: Ctx, a: AgentDef, x: number, y: number) {
  const color = STATUS_COLOR[a.status];
  const t = STATUS_LABEL[a.status] ?? "Activo";
  pill(ctx, x, y - 44, `${a.name.toUpperCase()} · ${t}`, color, 9);
  if (a.status === "aprobacion") {
    const bob = Math.round(Math.sin(Date.now() / 220) * 2);
    r(ctx, x + 25, y - 56 + bob, 10, 10, "#e8784b");
    label(ctx, "!", x + 28, y - 48 + bob, { size: 10, color: "#1a1208" });
  }
}

export function drawAgents(
  ctx: Ctx,
  agents: AgentDef[],
  selected: string | null,
  hovered: string | null
): AgentHit[] {
  const hits: AgentHit[] = [];
  const ordered = [...agents].sort((a, b) => {
    const pa = agentScreen(a);
    const pb = agentScreen(b);
    return (pb?.y ?? 0) - (pa?.y ?? 0);
  });
  for (const a of ordered) {
    const p = agentScreen(a);
    if (!p) continue;
    const spot = AGENT_SPOT[a.id];
    const rm = roomById(spot?.room ?? a.roomId);
    const baseY = rm ? rm.floorY : p.y;

    // aura de selección
    if (selected === a.id) {
      ctx.save();
      ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 260) * 0.15;
      ctx.fillStyle = STATUS_COLOR[a.status];
      ctx.beginPath();
      ctx.ellipse(p.x, baseY - (spot?.v ?? 0) * KY + 1, 13, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const idle = Math.sin(Date.now() / 900 + a.name.length) > 0.6 ? 1 : 0;
    drawPerson(
      ctx,
      p.x,
      p.y + idle,
      {
        skin: a.skin,
        hair: a.hair,
        shirt: a.shirt,
        pants: "#2b3245",
        shoes: "#1d2433",
        accent: a.accent
      },
      0,
      { scale: 0.92 }
    );

    // pequeño indicador de actividad sobre la cabeza
    const dotY = p.y - 31;
    const pulse = a.status === "trabajando" || a.status === "pensando";
    const s = pulse ? 2 + (Math.sin(Date.now() / 300) > 0 ? 1 : 0) : 2;
    r(ctx, p.x - s / 2, dotY - s, s, s, STATUS_COLOR[a.status]);

    drawStatusTag(ctx, a, p.x, p.y);
    if (hovered === a.id || selected === a.id) {
      label(ctx, a.role, p.x, p.y + 12, {
        size: 9,
        color: "#9fd8ee",
        align: "center"
      });
    }
    hits.push({ id: a.id, x: p.x, y: p.y });
  }
  return hits;
}

export function drawAvatar(ctx: Ctx, av: AvatarState, t: number) {
  const p = avatarScreen(av);
  const f = av.moving ? (Math.floor(t / 110) % 4) : 0;

  // anillo bajo los pies
  ctx.save();
  ctx.globalAlpha = 0.35 + Math.sin(t / 480) * 0.08;
  ctx.fillStyle = "#6fe3ff";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 1, 11, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawPerson(ctx, p.x, p.y, AVATAR_STYLE, f, {
    flip: av.dir < 0,
    backpack: true
  });

  // etiqueta "TÚ"
  r(ctx, p.x - 10, p.y - 45, 20, 9, "#0e1624");
  r(ctx, p.x - 10, p.y - 45, 20, 1, "#6fe3ff");
  label(ctx, "TÚ", p.x, p.y - 38, {
    size: 8,
    color: "#bfe9ff",
    align: "center",
    font: '"Press Start 2P", monospace'
  });
}

export function drawTargetMarker(ctx: Ctx, x: number, y: number, t: number) {
  const k = (t / 220) % 1;
  ctx.save();
  ctx.globalAlpha = 0.7 * (1 - k);
  ctx.strokeStyle = "#6fe3ff";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 5 + k * 9, 2 + k * 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawHoverBox(ctx: Ctx, rm: PlacedRoom, color: string) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(rm.x, rm.floorY);
  ctx.lineTo(rm.x + rm.w, rm.floorY);
  ctx.lineTo(rm.x + rm.w + DXF, rm.floorY - DXF * (KY / KX));
  ctx.lineTo(rm.x + DXF, rm.floorY - DXF * (KY / KX));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawElevatorPrompt(ctx: Ctx, floor: number) {
  const b = FLOORS[floor];
  const x = BX + BW + 8;
  const y = b.y0 + 18;
  pill(ctx, x + 10, y, "E · ASCENSOR", "#6fe3ff", 8);
}

export { darken, lighten, BW };
