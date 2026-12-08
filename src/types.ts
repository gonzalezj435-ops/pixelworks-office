import type { FloorPaint, WallPaint } from "./engine/habbo";
import type { Prop } from "./engine/props";

export type AgentStatus =
  | "trabajando"
  | "pensando"
  | "reunion"
  | "esperando"
  | "aprobacion"
  | "completado";

export interface RoomDef {
  id: string;
  name: string;
  short: string;
  floor: number;
  col: number;
  icon: IconName;
  accent: string;
  desc: string;
}

export type IconName =
  | "logo"
  | "home"
  | "check"
  | "chart"
  | "brush"
  | "house"
  | "food"
  | "game"
  | "crown"
  | "robot"
  | "people"
  | "floors"
  | "agents"
  | "tasks"
  | "mail"
  | "calendar"
  | "exit"
  | "pin"
  | "lock";

export interface AgentDef {
  id: string;
  name: string;
  role: string;
  roomId: string;
  status: AgentStatus;
  task: string;
  shirt: string;
  hair: string;
  skin: string;
  accent: string;
  bio: string;
}

export type TaskStatus = "pendiente" | "en curso" | "hecho";

export interface Task {
  id: string;
  title: string;
  agentId: string;
  status: TaskStatus;
  due: string;
  client?: string;
}

export interface Approval {
  id: string;
  title: string;
  detail: string;
  agentId: string;
  risk: "bajo" | "medio" | "alto";
  status: "pendiente" | "aprobado" | "rechazado";
}

export interface Message {
  id: string;
  from: string;
  subject: string;
  body: string;
  time: string;
  read: boolean;
  client?: string;
}

export interface CalendarEvent {
  day: number;
  title: string;
  kind: "campana" | "reunion" | "entrega" | "contenido";
}

export type PanelId =
  | "camila"
  | "editor"
  | "pisos"
  | "agentes"
  | "tareas"
  | "mensajes"
  | "calendario"
  | "sala"
  | "salir"
  | null;

export type BriefStatus = "pendiente" | "delegada" | "en-proceso" | "lista" | "hecha";

export type BriefKind =
  | "metricas"
  | "contenido"
  | "aprobacion"
  | "propuesta"
  | "mensajes"
  | "seguimiento";

export interface BriefStep {
  agentId: string;
  label: string;
}

export interface BriefTask {
  id: string;
  time: string;
  title: string;
  detail: string;
  client?: string;
  kind: BriefKind;
  agentId: string;
  delegable: boolean;
  priority: "alta" | "media" | "baja";
  status: BriefStatus;
  result?: string;
  steps?: BriefStep[];
  action?: { panel: Exclude<PanelId, null>; label: string };
}

export type CourierPhase = "pickup" | "away" | "returning" | "done";

export interface Courier {
  taskId: string;
  agentId: string;
  toRoom: string;
  toFloor: number;
  phase: CourierPhase;
  startedAt: number;
}

/** Agente real conectado por el puente HTTP local. */
export type LiveState = "working" | "thinking" | "idle" | "done" | "asleep" | "offline";

export interface LiveAgent {
  id: string;
  name: string;
  role: string;
  state: LiveState;
  task: string;
  desk: number;
  color: string;
  firstSeen: number;
  lastSeen: number;
  /** Calculado por el puente según el último heartbeat. */
  presence: "online" | "asleep" | "offline";
}

export interface LiveEvent {
  id: string;
  agent: string;
  text: string;
  kind: "info" | "tool" | "done" | "error";
  at: number;
}

/** Una sala personalizada por el usuario, guardada en este navegador. */
export interface RoomEdit {
  props: Prop[];
  floorPaint: FloorPaint;
  walls: WallPaint;
}
