import type { AvStyle, FloorPaint, WallPaint } from "./habbo";
import type { Prop, WallDecor } from "./props";

export interface AgentSpot {
  id: string;
  x: number;
  y: number;
}

export interface NpcSpec {
  name: string;
  role: string;
  style: AvStyle;
  x: number;
  y: number;
}

export interface RoomSpec {
  id: string;
  name: string;
  short: string;
  floor: number;
  accent: string;
  built: boolean;
  w: number;
  h: number;
  floorPaint: FloorPaint;
  walls: WallPaint;
  decor: WallDecor[];
  props: Prop[];
  spawn: { x: number; y: number };
  agentSpots?: AgentSpot[];
  npc?: NpcSpec;
  npcs?: NpcSpec[];
  lights?: { x: number; y: number; rx: number; ry: number; color: string; alpha: number }[];
}

const RECEPCION: RoomSpec = {
  id: "recepcion",
  name: "Recepción",
  short: "Lobby",
  floor: 0,
  accent: "#e8b04b",
  built: true,
  w: 13,
  h: 10,
  floorPaint: {
    base: "#b08a5e",
    a: "#e7d7b8",
    b: "#d6c1a0",
    line: "#c2a982",
    trim: "#8a6a4a"
  },
  walls: {
    left: "#e3d2b4",
    right: "#f2e3c9",
    stripe: "#d9c5a3",
    trim: "#f8efdd",
    base: "#7d5232",
    rail: "#a9744a"
  },
  decor: [
    { kind: "window", side: "right", u0: 0.9, u1: 3.5, h0: 44, h1: 102 },
    { kind: "art", side: "right", u0: 3.9, u1: 4.7, h0: 58, h1: 92, accent: "#e8a04b" },
    { kind: "sign", side: "right", u0: 5.1, u1: 10.9, h0: 40, h1: 106, text: "PIXELWORKS", sub: "AGENCIA DE IA CREATIVA", accent: "#e8b04b" },
    { kind: "clock", side: "right", u0: 11.5, u1: 12.3, h0: 68, h1: 92 },
    { kind: "elevator", side: "left", u0: 1.1, u1: 3.3, h0: 0, h1: 92, action: "pisos" },
    { kind: "window", side: "left", u0: 4.5, u1: 6.3, h0: 44, h1: 102 },
    { kind: "board", side: "left", u0: 6.8, u1: 8.1, h0: 52, h1: 92 },
    { kind: "door", side: "left", u0: 8.7, u1: 9.8, h0: 0, h1: 82, action: "exit" }
  ],
  props: [
    { kind: "rug", x: 5.6, y: 2.9, w: 2.6, d: 6.4, c: "#a8342f", c2: "#c2453c" },
    { kind: "rug", x: 0.45, y: 8.6, w: 1.3, d: 1.0, c: "#7d2a26", c2: "#a8342f" },
    { kind: "vendingMachine", x: 0.6, y: 6.2, c: "#e85d75" },
    { kind: "sofa", x: 1.1, y: 5.2, w: 3.3, d: 1.5, c: "#3f6f8f" },
    { kind: "coffeeTable", x: 2.2, y: 7.3, w: 2.1, d: 1.2, c: "#7d5232", c2: "#d96bb1" },
    { kind: "armchair", x: 4.9, y: 6.9, w: 1.3, d: 1.3, c: "#8a5a3a" },
    { kind: "counter", x: 5.1, y: 1.35, w: 5.7, d: 1.2, c: "#c9a071", c2: "#efe3cc", action: "sala", label: "Recepción" },
    { kind: "monitor", x: 6.0, y: 1.5, z: 29, c2: "#8fe9ff" },
    { kind: "papers", x: 7.5, y: 1.6, z: 29 },
    { kind: "coffeeCup", x: 8.3, y: 1.6, z: 29 },
    { kind: "vase", x: 9.7, y: 1.55, z: 29, c: "#6fae9a", c2: "#e8a04b" },
    { kind: "plant", x: 0.5, y: 3.9 },
    { kind: "plant", x: 11.9, y: 8.7 },
    { kind: "plant", x: 4.9, y: 9.4 },
    { kind: "shelf", x: 11.6, y: 1.0, w: 1.2, d: 0.7, h: 48, c: "#6b4326" },
    { kind: "cabinet", x: 10.6, y: 2.2, w: 1.0, d: 0.8, c: "#8a5a3a" },
    { kind: "boxes", x: 11.2, y: 6.6, w: 1.0, d: 1.0, c: "#b98a52" },
    { kind: "lamp", x: 0.7, y: 7.4 },
    { kind: "watercooler", x: 0.8, y: 2.4 }
  ],
  spawn: { x: 7.2, y: 7.8 },
  npc: {
    name: "Camila",
    role: "Asistente personal",
    x: 7.6,
    y: 0.7,
    style: { skin: "#f0c49a", hair: "#3a2b23", shirt: "#e8b04b", pants: "#2b3245", shoes: "#1d2433", accent: "#6fe3ff" }
  },
  lights: [
    { x: 7.4, y: 3.4, rx: 120, ry: 52, color: "255,208,140", alpha: 0.2 },
    { x: 2.6, y: 6.6, rx: 90, ry: 40, color: "255,205,130", alpha: 0.14 }
  ]
};

const PRODUCCION: RoomSpec = {
  id: "produccion",
  name: "Producción",
  short: "Producción",
  floor: 1,
  accent: "#d96bb1",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#8a5a36",
    a: "#b07a4e",
    b: "#a06c43",
    line: "#8a5a36",
    trim: "#6b4326"
  },
  walls: {
    left: "#eed6e2",
    right: "#f7e4ee",
    stripe: "#e2c2d3",
    trim: "#fdf3f8",
    base: "#a06f88",
    rail: "#c99ab2"
  },
  decor: [
    { kind: "board", side: "right", u0: 0.8, u1: 4.2, h0: 42, h1: 104, text: "MOODBOARD DICIEMBRE" },
    { kind: "board", side: "right", u0: 5.0, u1: 8.2, h0: 46, h1: 100, items: ["#8b5cf6", "#4ad6c2", "#f0c24b", "#e85d75"] },
    { kind: "shelf", side: "right", u0: 9.0, u1: 10.3, h0: 54, h1: 92 },
    { kind: "art", side: "right", u0: 10.8, u1: 11.6, h0: 58, h1: 90, accent: "#8b5cf6" },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.1, h0: 0, h1: 86, action: "pisos" },
    { kind: "neon", side: "left", u0: 3.0, u1: 4.6, h0: 66, h1: 92, accent: "#d96bb1" },
    { kind: "window", side: "left", u0: 5.2, u1: 7.0, h0: 44, h1: 100 },
    { kind: "clock", side: "left", u0: 7.7, u1: 8.5, h0: 66, h1: 90 }
  ],
  props: [
    { kind: "rug", x: 3.4, y: 2.6, w: 6.1, d: 3.6, c: "#a44b7c", c2: "#cf87ad" },
    { kind: "table", x: 4.4, y: 3.3, w: 4.4, d: 2.0, h: 24, c: "#b58a63" },
    { kind: "chair", x: 4.8, y: 2.3, c: "#8b5cf6" },
    { kind: "chair", x: 4.8, y: 5.6, c: "#8b5cf6" },
    { kind: "desk", x: 9.5, y: 2.6, w: 2.0, d: 1.1, h: 26, c: "#9b7a5e" },
    { kind: "officeChair", x: 9.9, y: 4.2, c: "#6b5f8f" },
    { kind: "monitor", x: 10.0, y: 2.75, z: 26, c2: "#ffd9f0" },
    { kind: "laptop", x: 5.2, y: 3.5, z: 24, c2: "#8fe9ff" },
    { kind: "papers", x: 7.1, y: 3.6, z: 24 },
    { kind: "coffeeCup", x: 6.7, y: 4.4, z: 24 },
    { kind: "vase", x: 6.1, y: 3.5, z: 24, c: "#6fae9a", c2: "#e85d75" },
    { kind: "shelf", x: 11.1, y: 0.9, w: 1.2, d: 0.7, h: 48, c: "#6b4326" },
    { kind: "cabinet", x: 9.6, y: 1.0, w: 1.0, d: 0.8, c: "#8a5a3a" },
    { kind: "camera", x: 9.4, y: 6.7 },
    { kind: "boxes", x: 0.8, y: 2.2, w: 1.0, d: 1.0, c: "#b98a52" },
    { kind: "plant", x: 0.6, y: 7.6 },
    { kind: "plant", x: 11.2, y: 7.5 },
    { kind: "plant", x: 2.4, y: 0.9 },
    { kind: "lamp", x: 0.7, y: 4.7 }
  ],
  spawn: { x: 6.4, y: 7.2 },
  agentSpots: [
    { id: "luna", x: 10.4, y: 2.15 },
    { id: "sofia", x: 4.2, y: 6.4 },
    { id: "eva", x: 7.6, y: 6.6 }
  ],
  lights: [
    { x: 6.6, y: 4.2, rx: 120, ry: 52, color: "255,190,220", alpha: 0.16 },
    { x: 2.2, y: 6.0, rx: 80, ry: 36, color: "255,205,150", alpha: 0.12 }
  ]
};

const APROBACIONES: RoomSpec = {
  id: "aprobaciones",
  name: "Aprobaciones",
  short: "Aprobaciones",
  floor: 1,
  accent: "#4fc27a",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#6f8f7a",
    a: "#dce9dc",
    b: "#c9dbcb",
    line: "#a9c2ad",
    trim: "#4f6b58"
  },
  walls: {
    left: "#d6e8dc",
    right: "#e6f2e8",
    stripe: "#c4ddd0",
    trim: "#f4fbf6",
    base: "#3d5a48",
    rail: "#6f8f7a"
  },
  decor: [
    { kind: "sign", side: "right", u0: 0.6, u1: 5.4, h0: 46, h1: 104, text: "APROBACIONES", sub: "SOLO CON TU OK", accent: "#4fc27a" },
    { kind: "board", side: "right", u0: 5.8, u1: 8.2, h0: 50, h1: 98, text: "COLA DE REVISIÓN" },
    { kind: "window", side: "right", u0: 8.7, u1: 10.6, h0: 46, h1: 100 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "art", side: "left", u0: 2.9, u1: 3.8, h0: 60, h1: 92, accent: "#4fc27a" },
    { kind: "window", side: "left", u0: 4.4, u1: 6.4, h0: 46, h1: 100 },
    { kind: "clock", side: "left", u0: 7.0, u1: 7.8, h0: 68, h1: 92 }
  ],
  props: [
    { kind: "rug", x: 3.0, y: 2.6, w: 6.2, d: 3.8, c: "#4f8a67", c2: "#8fc2a6" },
    { kind: "desk", x: 3.2, y: 3.2, w: 5.2, d: 1.2, h: 26, c: "#8f7a5e" },
    { kind: "officeChair", x: 3.5, y: 4.9, c: "#4b6b58" },
    { kind: "officeChair", x: 5.5, y: 4.9, c: "#4b6b58" },
    { kind: "officeChair", x: 7.3, y: 4.9, c: "#4b6b58" },
    { kind: "monitor", x: 3.9, y: 3.35, z: 26, c2: "#8ff0b8" },
    { kind: "monitor", x: 5.7, y: 3.35, z: 26, c2: "#8ff0b8" },
    { kind: "monitor", x: 7.5, y: 3.35, z: 26, c2: "#8ff0b8" },
    { kind: "papers", x: 4.7, y: 3.6, z: 26 },
    { kind: "coffeeCup", x: 5.4, y: 3.6, z: 26 },
    { kind: "sofa", x: 0.8, y: 5.6, w: 2.8, d: 1.4, c: "#3f6f8f" },
    { kind: "coffeeTable", x: 1.3, y: 7.3, w: 1.8, d: 1.0, c: "#6b4326" },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 48, c: "#5b4a38" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#7d6a52" },
    { kind: "printer", x: 8.8, y: 1.05, w: 1.0, d: 0.8, c: "#cfd6da" },
    { kind: "plant", x: 0.7, y: 2.8 },
    { kind: "plant", x: 10.9, y: 4.6 },
    { kind: "lamp", x: 0.8, y: 4.4 },
    { kind: "vase", x: 8.1, y: 3.4, z: 26, c: "#6fae9a", c2: "#4fc27a" }
  ],
  spawn: { x: 6.0, y: 7.6 },
  lights: [
    { x: 5.8, y: 3.8, rx: 120, ry: 50, color: "190,255,210", alpha: 0.16 },
    { x: 1.9, y: 6.7, rx: 80, ry: 34, color: "255,215,150", alpha: 0.12 }
  ]
};

const INFORMES: RoomSpec = {
  id: "informes",
  name: "Informes",
  short: "Informes",
  floor: 1,
  accent: "#4aa3e8",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#5f7f9e",
    a: "#d3e2ee",
    b: "#c2d4e4",
    line: "#9db8ce",
    trim: "#4a647d"
  },
  walls: {
    left: "#d5e5f2",
    right: "#e7f2fb",
    stripe: "#c2d5e6",
    trim: "#f6fbff",
    base: "#37506a",
    rail: "#5f7f9e"
  },
  decor: [
    { kind: "board", side: "right", u0: 0.7, u1: 4.5, h0: 44, h1: 104, text: "RESULTADOS DEL MES" },
    { kind: "window", side: "right", u0: 5.0, u1: 7.2, h0: 46, h1: 100 },
    { kind: "shelf", side: "right", u0: 7.7, u1: 9.0, h0: 54, h1: 92 },
    { kind: "clock", side: "right", u0: 9.6, u1: 10.4, h0: 68, h1: 92 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "art", side: "left", u0: 2.9, u1: 3.8, h0: 60, h1: 92, accent: "#4aa3e8" },
    { kind: "neon", side: "left", u0: 4.4, u1: 6.4, h0: 64, h1: 94, accent: "#4aa3e8", text: "DATA" },
    { kind: "window", side: "left", u0: 7.0, u1: 8.8, h0: 46, h1: 98 }
  ],
  props: [
    { kind: "rug", x: 2.8, y: 2.6, w: 6.4, d: 3.8, c: "#3f6f9e", c2: "#8fc2e8" },
    { kind: "desk", x: 3.0, y: 3.2, w: 4.4, d: 1.2, h: 26, c: "#8f7a5e" },
    { kind: "officeChair", x: 3.4, y: 4.9, c: "#3f5872" },
    { kind: "officeChair", x: 5.4, y: 4.9, c: "#3f5872" },
    { kind: "monitor", x: 3.6, y: 3.35, z: 26, c2: "#8fe9ff" },
    { kind: "monitor", x: 5.0, y: 3.35, z: 26, c2: "#8fe9ff" },
    { kind: "laptop", x: 6.2, y: 3.4, z: 26, c2: "#c9f0ff" },
    { kind: "papers", x: 4.3, y: 3.7, z: 26 },
    { kind: "coffeeCup", x: 6.7, y: 3.7, z: 26 },
    { kind: "desk", x: 7.4, y: 5.0, w: 3.0, d: 1.1, h: 24, c: "#6f6657" },
    { kind: "officeChair", x: 8.2, y: 6.4, c: "#3f5872" },
    { kind: "monitor", x: 8.0, y: 5.15, z: 24, c2: "#8fe9ff" },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 44, c: "#5b4a38" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#7d6a52" },
    { kind: "printer", x: 8.7, y: 1.05, w: 1.0, d: 0.8, c: "#cfd6da" },
    { kind: "plant", x: 0.7, y: 2.8 },
    { kind: "plant", x: 10.8, y: 4.4 },
    { kind: "lamp", x: 0.8, y: 4.4 },
    { kind: "boxes", x: 10.6, y: 7.0, w: 0.9, d: 0.9, c: "#b98a52" }
  ],
  spawn: { x: 6.0, y: 7.6 },
  agentSpots: [
    { id: "max", x: 8.9, y: 4.6 },
    { id: "mila", x: 4.0, y: 6.2 },
    { id: "bruno", x: 6.6, y: 6.4 }
  ],
  lights: [
    { x: 5.6, y: 3.8, rx: 120, ry: 50, color: "170,225,255", alpha: 0.16 },
    { x: 8.2, y: 5.6, rx: 80, ry: 34, color: "255,215,150", alpha: 0.12 }
  ]
};

const INMOBILIARIA: RoomSpec = {
  id: "inmobiliaria",
  name: "Cliente: Inmobiliaria",
  short: "Inmobiliaria",
  floor: 2,
  accent: "#e8a04b",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#b08356",
    a: "#ecdcc0",
    b: "#ddcaab",
    line: "#c6ae8a",
    trim: "#8a6544"
  },
  walls: {
    left: "#f0e2cd",
    right: "#fbf1de",
    stripe: "#e4d3b8",
    trim: "#fffaf0",
    base: "#7d5232",
    rail: "#a9744a"
  },
  decor: [
    { kind: "sign", side: "right", u0: 0.7, u1: 4.3, h0: 52, h1: 102, text: "INMOBILIARIA", sub: "PROPIEDADES & CAMPAÑAS", accent: "#e8a04b" },
    { kind: "board", side: "right", u0: 4.8, u1: 7.9, h0: 46, h1: 100, text: "PROPIEDADES", items: ["#e8a04b", "#4f8fd6", "#5fbf7a", "#c95f5f"] },
    { kind: "window", side: "right", u0: 8.4, u1: 10.6, h0: 46, h1: 100 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "art", side: "left", u0: 2.9, u1: 3.8, h0: 60, h1: 92, accent: "#e8a04b" },
    { kind: "window", side: "left", u0: 4.4, u1: 6.4, h0: 46, h1: 100 },
    { kind: "door", side: "left", u0: 7.0, u1: 8.0, h0: 0, h1: 82, action: "exit" }
  ],
  props: [
    { kind: "rug", x: 2.8, y: 2.6, w: 6.6, d: 3.8, c: "#b56a2f", c2: "#e8b07a" },
    { kind: "desk", x: 3.0, y: 3.2, w: 3.8, d: 1.2, h: 26, c: "#8f7a5e" },
    { kind: "officeChair", x: 3.4, y: 4.9, c: "#6b4a34" },
    { kind: "officeChair", x: 5.2, y: 4.9, c: "#6b4a34" },
    { kind: "monitor", x: 3.6, y: 3.35, z: 26, c2: "#ffd89a" },
    { kind: "laptop", x: 5.4, y: 3.4, z: 26, c2: "#ffe6b8" },
    { kind: "papers", x: 4.5, y: 3.7, z: 26 },
    { kind: "table", x: 7.6, y: 3.0, w: 2.6, d: 1.5, h: 23, c: "#7d5232" },
    { kind: "boxes", x: 7.9, y: 3.2, z: 23, w: 0.55, d: 0.55, h: 7, c: "#e8e2d4" },
    { kind: "boxes", x: 8.6, y: 3.2, z: 23, w: 0.55, d: 0.55, h: 7, c: "#d9c9a8" },
    { kind: "boxes", x: 9.2, y: 3.2, z: 23, w: 0.55, d: 0.55, h: 7, c: "#e8e2d4" },
    { kind: "chair", x: 8.0, y: 4.8, c: "#b56a2f" },
    { kind: "chair", x: 9.2, y: 4.8, c: "#b56a2f" },
    { kind: "sofa", x: 0.8, y: 5.4, w: 2.8, d: 1.4, c: "#3f6f8f" },
    { kind: "coffeeTable", x: 1.3, y: 7.2, w: 1.8, d: 1.0, c: "#7d5232" },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 48, c: "#6b4326" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#8a5a3a" },
    { kind: "plant", x: 0.7, y: 2.8 },
    { kind: "plant", x: 10.8, y: 6.9 },
    { kind: "lamp", x: 0.8, y: 4.4 },
    { kind: "vase", x: 9.4, y: 2.9, z: 16, c: "#6fae9a", c2: "#e8a04b" }
  ],
  spawn: { x: 6.0, y: 7.6 },
  npcs: [
    {
      name: "Rojas",
      role: "Cliente",
      x: 8.8,
      y: 4.9,
      style: { skin: "#e0ac85", hair: "#4a3a2a", shirt: "#5a4a6a", pants: "#2c3550", shoes: "#1b2030", accent: "#e8a04b" }
    }
  ],
  lights: [
    { x: 5.6, y: 3.8, rx: 120, ry: 50, color: "255,210,150", alpha: 0.18 },
    { x: 1.9, y: 6.6, rx: 80, ry: 34, color: "255,205,140", alpha: 0.12 }
  ]
};

const RESTAURANTE: RoomSpec = {
  id: "restaurante",
  name: "Cliente: Restaurante",
  short: "Restaurante",
  floor: 2,
  accent: "#e86a4b",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#a05a3f",
    a: "#e8cdb4",
    b: "#d9b99c",
    line: "#c2a086",
    trim: "#7d4028"
  },
  walls: {
    left: "#f0d6c7",
    right: "#fbe6d8",
    stripe: "#e4c2ae",
    trim: "#fff6ef",
    base: "#7d3a28",
    rail: "#a05a3f"
  },
  decor: [
    { kind: "board", side: "right", u0: 0.7, u1: 3.8, h0: 52, h1: 102, text: "MENÚ DEL DÍA" },
    { kind: "neon", side: "right", u0: 4.3, u1: 6.7, h0: 62, h1: 96, accent: "#e86a4b", text: "SABOR" },
    { kind: "window", side: "right", u0: 7.2, u1: 9.6, h0: 46, h1: 100 },
    { kind: "clock", side: "right", u0: 10.0, u1: 10.8, h0: 68, h1: 92 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "art", side: "left", u0: 2.9, u1: 3.8, h0: 60, h1: 92, accent: "#e86a4b" },
    { kind: "window", side: "left", u0: 4.4, u1: 6.4, h0: 46, h1: 100 },
    { kind: "shelf", side: "left", u0: 7.0, u1: 8.2, h0: 50, h1: 88 }
  ],
  props: [
    { kind: "rug", x: 2.8, y: 2.6, w: 6.6, d: 3.8, c: "#a03f2f", c2: "#d98a6a" },
    { kind: "counter", x: 2.2, y: 1.2, w: 5.4, d: 1.2, c: "#8a5a3a", c2: "#efe3cc", action: "sala", label: "Barra" },
    { kind: "stool", x: 2.8, y: 2.8, c: "#a03f2f" },
    { kind: "stool", x: 4.0, y: 2.8, c: "#a03f2f" },
    { kind: "stool", x: 5.2, y: 2.8, c: "#a03f2f" },
    { kind: "stool", x: 6.4, y: 2.8, c: "#a03f2f" },
    { kind: "coffeeCup", x: 3.2, y: 1.5, z: 29 },
    { kind: "vase", x: 6.6, y: 1.45, z: 29, c: "#6fae9a", c2: "#e86a4b" },
    { kind: "table", x: 2.6, y: 5.0, w: 1.3, d: 1.3, h: 24, c: "#7d5232" },
    { kind: "chair", x: 2.8, y: 4.3, c: "#a03f2f" },
    { kind: "chair", x: 2.8, y: 6.5, c: "#a03f2f" },
    { kind: "table", x: 8.4, y: 5.2, w: 1.3, d: 1.3, h: 24, c: "#7d5232" },
    { kind: "chair", x: 8.6, y: 4.5, c: "#a03f2f" },
    { kind: "chair", x: 8.6, y: 6.7, c: "#a03f2f" },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 48, c: "#5b4a38" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#8a5a3a" },
    { kind: "plant", x: 0.7, y: 4.4 },
    { kind: "plant", x: 10.8, y: 6.9 },
    { kind: "lamp", x: 0.8, y: 3.4 }
  ],
  spawn: { x: 6.0, y: 7.6 },
  npcs: [
    {
      name: "Chef Ana",
      role: "Cliente",
      x: 6.9,
      y: 0.85,
      style: { skin: "#f2c9a0", hair: "#3a2b23", shirt: "#f4f1e8", pants: "#2c3550", shoes: "#1b2030", accent: "#e86a4b" }
    }
  ],
  lights: [
    { x: 5.4, y: 4.0, rx: 120, ry: 50, color: "255,190,140", alpha: 0.2 },
    { x: 8.8, y: 5.8, rx: 80, ry: 34, color: "255,170,120", alpha: 0.14 }
  ]
};

const TIENDA: RoomSpec = {
  id: "tienda",
  name: "Cliente: Tienda Tech",
  short: "Tienda Tech",
  floor: 2,
  accent: "#8b6cf0",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#5f5a86",
    a: "#d8d4ee",
    b: "#c6c0e2",
    line: "#a9a2cc",
    trim: "#4a4470"
  },
  walls: {
    left: "#dcd7f2",
    right: "#ece9fb",
    stripe: "#c9c2e6",
    trim: "#f8f6ff",
    base: "#3c375e",
    rail: "#6b64a0"
  },
  decor: [
    { kind: "neon", side: "right", u0: 0.7, u1: 3.4, h0: 64, h1: 98, accent: "#8b6cf0", text: "TECH" },
    { kind: "shelf", side: "right", u0: 3.9, u1: 7.0, h0: 46, h1: 92 },
    { kind: "window", side: "right", u0: 7.5, u1: 10.4, h0: 46, h1: 100 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "board", side: "left", u0: 2.9, u1: 5.2, h0: 48, h1: 98, text: "NOVEDADES" },
    { kind: "window", side: "left", u0: 5.7, u1: 7.6, h0: 46, h1: 100 },
    { kind: "clock", side: "left", u0: 8.0, u1: 8.8, h0: 68, h1: 92 }
  ],
  props: [
    { kind: "rug", x: 3.0, y: 2.6, w: 6.2, d: 3.8, c: "#5f4fa0", c2: "#a08fe0" },
    { kind: "shelf", x: 2.0, y: 2.4, w: 3.0, d: 0.9, h: 48, c: "#4a4260" },
    { kind: "shelf", x: 6.4, y: 2.4, w: 3.0, d: 0.9, h: 48, c: "#4a4260" },
    { kind: "counter", x: 4.1, y: 5.2, w: 3.8, d: 1.1, c: "#5a5378", c2: "#d8d4ee", action: "sala", label: "Mostrador" },
    { kind: "monitor", x: 5.0, y: 5.35, z: 29, c2: "#c9b8ff" },
    { kind: "laptop", x: 6.8, y: 5.4, z: 29, c2: "#c9b8ff" },
    { kind: "boxes", x: 8.9, y: 2.6, w: 0.8, d: 0.8, c: "#8b6cf0" },
    { kind: "boxes", x: 9.6, y: 2.6, w: 0.7, d: 0.7, c: "#b58cf0" },
    { kind: "stool", x: 4.6, y: 6.8, c: "#6b5f8f" },
    { kind: "stool", x: 7.2, y: 6.8, c: "#6b5f8f" },
    { kind: "camera", x: 2.4, y: 7.3 },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 44, c: "#4a4260" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#5a5378" },
    { kind: "plant", x: 0.7, y: 3.2 },
    { kind: "plant", x: 10.8, y: 6.9 },
    { kind: "lamp", x: 0.8, y: 5.0 }
  ],
  spawn: { x: 6.0, y: 7.5 },
  npcs: [
    {
      name: "Vera",
      role: "Cliente",
      x: 8.2,
      y: 6.7,
      style: { skin: "#c98b62", hair: "#171b26", shirt: "#8b6cf0", pants: "#2c3550", shoes: "#1b2030", accent: "#c9b8ff" }
    }
  ],
  lights: [
    { x: 5.4, y: 4.0, rx: 120, ry: 50, color: "200,180,255", alpha: 0.18 },
    { x: 2.2, y: 3.2, rx: 80, ry: 34, color: "150,220,255", alpha: 0.12 }
  ]
};

const DIRECCION: RoomSpec = {
  id: "direccion",
  name: "Dirección",
  short: "Dirección",
  floor: 3,
  accent: "#f0c24b",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#8a6a44",
    a: "#e8d6b4",
    b: "#d9c4a0",
    line: "#c2a982",
    trim: "#6b4a30"
  },
  walls: {
    left: "#e9d8bd",
    right: "#f7e9d2",
    stripe: "#dbc8a8",
    trim: "#fdf5e6",
    base: "#5e3f2a",
    rail: "#8a6a44"
  },
  decor: [
    { kind: "window", side: "right", u0: 0.7, u1: 3.8, h0: 46, h1: 104 },
    { kind: "art", side: "right", u0: 4.3, u1: 5.2, h0: 58, h1: 94, accent: "#f0c24b" },
    { kind: "shelf", side: "right", u0: 5.7, u1: 7.2, h0: 48, h1: 96 },
    { kind: "clock", side: "right", u0: 7.8, u1: 8.6, h0: 68, h1: 92 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "window", side: "left", u0: 2.9, u1: 5.0, h0: 46, h1: 102 },
    { kind: "art", side: "left", u0: 5.5, u1: 6.4, h0: 60, h1: 92, accent: "#4fc27a" },
    { kind: "shelf", side: "left", u0: 7.0, u1: 8.2, h0: 50, h1: 90 }
  ],
  props: [
    { kind: "rug", x: 2.8, y: 2.4, w: 6.4, d: 4.2, c: "#8a5a2f", c2: "#d9b06a" },
    { kind: "desk", x: 3.4, y: 2.9, w: 4.4, d: 1.4, h: 27, c: "#6b4a30" },
    { kind: "computer", x: 4.6, y: 3.1, c: "#3a3a3a", c2: "#8fe9ff" },
    { kind: "officeChair", x: 5.4, y: 2.1, c: "#3f2f24" },
    { kind: "chair", x: 4.2, y: 5.0, c: "#8a5a3a" },
    { kind: "chair", x: 6.4, y: 5.0, c: "#8a5a3a" },
    { kind: "laptop", x: 4.4, y: 3.2, z: 27, c2: "#ffe6a0" },
    { kind: "papers", x: 5.8, y: 3.4, z: 27 },
    { kind: "coffeeCup", x: 6.6, y: 3.4, z: 27 },
    { kind: "vase", x: 7.2, y: 3.1, z: 27, c: "#6fae9a", c2: "#f0c24b" },
    { kind: "sofa", x: 0.8, y: 5.8, w: 2.8, d: 1.4, c: "#7d3a3a" },
    { kind: "bed", x: 1.0, y: 7.2, w: 2.2, d: 1.5, c: "#8a5a2f", c2: "#d9b06a" },
    { kind: "wardrobe", x: 3.6, y: 7.0, c: "#3a3a3a" },
    { kind: "coffeeTable", x: 1.3, y: 7.4, w: 1.8, d: 1.0, c: "#6b4a30" },
    { kind: "shelf", x: 10.9, y: 0.95, w: 1.1, d: 0.7, h: 46, c: "#5b3f2a" },
    { kind: "cabinet", x: 9.7, y: 1.05, w: 1.0, d: 0.8, c: "#7d5a3a" },
    { kind: "boxes", x: 10.2, y: 6.9, w: 0.8, d: 0.8, c: "#c9a24b" },
    { kind: "plant", x: 0.7, y: 3.2 },
    { kind: "plant", x: 10.8, y: 4.6 },
    { kind: "lamp", x: 0.8, y: 4.6 }
  ],
  spawn: { x: 6.0, y: 7.6 },
  agentSpots: [{ id: "nova", x: 7.0, y: 2.0 }],
  lights: [
    { x: 5.4, y: 3.8, rx: 120, ry: 50, color: "255,215,140", alpha: 0.2 },
    { x: 1.9, y: 6.8, rx: 80, ry: 34, color: "255,200,130", alpha: 0.14 }
  ]
};

const AGENTES: RoomSpec = {
  id: "agentes",
  name: "Sala de Agentes IA",
  short: "Agentes IA",
  floor: 3,
  accent: "#4ad6c2",
  built: true,
  w: 13,
  h: 9,
  floorPaint: {
    base: "#3f6f6a",
    a: "#d2ece8",
    b: "#bedfda",
    line: "#9cc4be",
    trim: "#2f5854"
  },
  walls: {
    left: "#d2eae6",
    right: "#e4f6f3",
    stripe: "#bcdcd7",
    trim: "#f4fffd",
    base: "#2c4a48",
    rail: "#4f7f7a"
  },
  decor: [
    { kind: "sign", side: "right", u0: 0.6, u1: 6.2, h0: 50, h1: 104, text: "AGENTES IA", sub: "EQUIPO AUTÓNOMO", accent: "#4ad6c2" },
    { kind: "board", side: "right", u0: 6.6, u1: 9.2, h0: 48, h1: 98, text: "TAREAS EN CURSO" },
    { kind: "neon", side: "right", u0: 9.7, u1: 11.6, h0: 64, h1: 96, accent: "#4ad6c2" },
    { kind: "elevator", side: "left", u0: 0.8, u1: 2.3, h0: 0, h1: 88, action: "pisos" },
    { kind: "window", side: "left", u0: 2.9, u1: 5.0, h0: 46, h1: 102 },
    { kind: "neon", side: "left", u0: 5.5, u1: 7.2, h0: 62, h1: 94, accent: "#4ad6c2", text: "IA" },
    { kind: "shelf", side: "left", u0: 7.7, u1: 8.9, h0: 50, h1: 90 }
  ],
  props: [
    { kind: "rug", x: 1.2, y: 2.2, w: 10.4, d: 4.2, c: "#2f6f6a", c2: "#7fc9bf" },
    { kind: "desk", x: 1.6, y: 2.7, w: 1.9, d: 1.1, h: 26, c: "#8f7a5e" },
    { kind: "desk", x: 4.0, y: 2.7, w: 1.9, d: 1.1, h: 26, c: "#8f7a5e" },
    { kind: "desk", x: 6.4, y: 2.7, w: 1.9, d: 1.1, h: 26, c: "#8f7a5e" },
    { kind: "desk", x: 8.8, y: 2.7, w: 1.9, d: 1.1, h: 26, c: "#8f7a5e" },
    { kind: "officeChair", x: 1.9, y: 4.3, c: "#2f5854" },
    { kind: "officeChair", x: 4.3, y: 4.3, c: "#2f5854" },
    { kind: "officeChair", x: 6.7, y: 4.3, c: "#2f5854" },
    { kind: "officeChair", x: 9.1, y: 4.3, c: "#2f5854" },
    { kind: "monitor", x: 1.9, y: 2.85, z: 26, c2: "#8ff0e4" },
    { kind: "monitor", x: 4.3, y: 2.85, z: 26, c2: "#8ff0e4" },
    { kind: "monitor", x: 6.7, y: 2.85, z: 26, c2: "#8ff0e4" },
    { kind: "monitor", x: 9.1, y: 2.85, z: 26, c2: "#8ff0e4" },
    { kind: "shelf", x: 11.9, y: 0.95, w: 1.0, d: 0.7, h: 46, c: "#3a4a48" },
    { kind: "cabinet", x: 10.8, y: 1.05, w: 1.0, d: 0.8, c: "#4a5a58" },
    { kind: "watercooler", x: 10.9, y: 6.9 },
    { kind: "plant", x: 0.7, y: 2.8 },
    { kind: "plant", x: 12.0, y: 6.9 },
    { kind: "lamp", x: 0.8, y: 4.6 },
    { kind: "boxes", x: 12.0, y: 1.0, w: 0.7, d: 0.7, c: "#4a7a74" }
  ],
  spawn: { x: 6.5, y: 7.4 },
  agentSpots: [{ id: "alex", x: 9.2, y: 2.15 }],
  lights: [
    { x: 5.8, y: 3.8, rx: 140, ry: 56, color: "150,255,235", alpha: 0.18 },
    { x: 2.2, y: 6.6, rx: 90, ry: 36, color: "150,220,255", alpha: 0.12 }
  ]
};

const REUNIONES: RoomSpec = {
  id: "reuniones",
  name: "Sala de Reuniones",
  short: "Reuniones",
  floor: 3,
  accent: "#b58cf0",
  built: true,
  w: 12,
  h: 9,
  floorPaint: {
    base: "#6a5f94",
    a: "#e2dcf2",
    b: "#d2cae8",
    line: "#b4aad2",
    trim: "#4f4678"
  },
  walls: {
    left: "#ded8f0",
    right: "#eeebfa",
    stripe: "#cbc3e4",
    trim: "#fbfaff",
    base: "#3f3860",
    rail: "#6a5f94"
  },
  decor: [
    { kind: "window", side: "right", u0: 0.7, u1: 3.8, h0: 46, h1: 104 },
    { kind: "board", side: "right", u0: 4.3, u1: 7.2, h0: 48, h1: 100, text: "PRESENTACIÓN" },
    { kind: "art", side: "right", u0: 7.7, u1: 8.6, h0: 60, h1: 92, accent: "#b58cf0" },
    { kind: "clock", side: "right", u0: 9.1, u1: 9.9, h0: 68, h1: 92 },
    { kind: "elevator", side: "left", u0: 0.7, u1: 2.2, h0: 0, h1: 88, action: "pisos" },
    { kind: "neon", side: "left", u0: 2.9, u1: 4.7, h0: 62, h1: 94, accent: "#b58cf0", text: "IDEAS" },
    { kind: "window", side: "left", u0: 5.2, u1: 7.2, h0: 46, h1: 100 }
  ],
  props: [
    { kind: "rug", x: 2.8, y: 2.6, w: 6.6, d: 4.0, c: "#5f4f8f", c2: "#a08fe0" },
    { kind: "table", x: 3.0, y: 3.0, w: 5.8, d: 2.2, h: 24, c: "#5a4a72" },
    { kind: "officeChair", x: 3.6, y: 2.2, c: "#4a4260" },
    { kind: "officeChair", x: 5.8, y: 2.2, c: "#4a4260" },
    { kind: "officeChair", x: 8.0, y: 2.2, c: "#4a4260" },
    { kind: "officeChair", x: 3.6, y: 5.9, c: "#4a4260" },
    { kind: "officeChair", x: 5.8, y: 5.9, c: "#4a4260" },
    { kind: "officeChair", x: 8.0, y: 5.9, c: "#4a4260" },
    { kind: "laptop", x: 3.8, y: 3.3, z: 24, c2: "#d9c9ff" },
    { kind: "papers", x: 5.2, y: 3.6, z: 24 },
    { kind: "coffeeCup", x: 6.4, y: 3.5, z: 24 },
    { kind: "vase", x: 7.4, y: 3.3, z: 24, c: "#6fae9a", c2: "#b58cf0" },
    { kind: "watercooler", x: 10.8, y: 1.0 },
    { kind: "shelf", x: 9.7, y: 1.05, w: 1.0, d: 0.7, h: 48, c: "#4a4260" },
    { kind: "plant", x: 0.7, y: 4.6 },
    { kind: "plant", x: 10.8, y: 6.9 },
    { kind: "lamp", x: 0.8, y: 3.4 }
  ],
  spawn: { x: 6.0, y: 7.5 },
  lights: [
    { x: 5.6, y: 4.0, rx: 130, ry: 54, color: "220,200,255", alpha: 0.18 },
    { x: 2.0, y: 3.0, rx: 80, ry: 34, color: "255,220,160", alpha: 0.12 }
  ]
};

export const ROOM_SPECS: Record<string, RoomSpec> = {
  recepcion: RECEPCION,
  aprobaciones: APROBACIONES,
  informes: INFORMES,
  produccion: PRODUCCION,
  inmobiliaria: INMOBILIARIA,
  restaurante: RESTAURANTE,
  tienda: TIENDA,
  direccion: DIRECCION,
  agentes: AGENTES,
  reuniones: REUNIONES
};

export function getRoom(id: string | null | undefined): RoomSpec | undefined {
  if (!id) return undefined;
  return ROOM_SPECS[id];
}

export const BUILT_ROOMS = Object.values(ROOM_SPECS).filter((r) => r.built);
