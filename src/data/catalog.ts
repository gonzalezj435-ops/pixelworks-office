import type { FloorPaint, WallPaint } from "../engine/habbo";

export interface CatalogItem {
  kind: string;
  label: string;
  c?: string;
  c2?: string;
  group: "muebles" | "deco";
}

/** Catálogo del editor. Los tamaños salen de los valores por defecto de props.ts. */
export const PROP_CATALOG: CatalogItem[] = [
  { kind: "desk", label: "Escritorio", c: "#9b7a5e", c2: "#d9c4a0", group: "muebles" },
  { kind: "table", label: "Mesa", c: "#b58a63", c2: "#e8dcc2", group: "muebles" },
  { kind: "chair", label: "Silla", c: "#8b5cf6", group: "muebles" },
  { kind: "officeChair", label: "Silla oficina", c: "#6b5f8f", group: "muebles" },
  { kind: "stool", label: "Taburete", c: "#a03f2f", group: "muebles" },
  { kind: "sofa", label: "Sofá", c: "#3f6f8f", group: "muebles" },
  { kind: "armchair", label: "Sillón", c: "#8a5a3a", group: "muebles" },
  { kind: "coffeeTable", label: "Mesa ratona", c: "#7d5232", c2: "#d96bb1", group: "muebles" },
  { kind: "counter", label: "Mostrador", c: "#c9a071", c2: "#efe3cc", group: "muebles" },
  { kind: "shelf", label: "Estantería", c: "#6b4326", group: "muebles" },
  { kind: "cabinet", label: "Archivador", c: "#8a5a3a", group: "muebles" },
  { kind: "boxes", label: "Cajas", c: "#b98a52", group: "deco" },
  { kind: "printer", label: "Impresora", c: "#cfd6da", group: "deco" },
  { kind: "plant", label: "Planta", c: "#6fae9a", c2: "#e8a04b", group: "deco" },
  { kind: "laptop", label: "Laptop", c: "#4a4260", group: "deco" },
  { kind: "computer", label: "Computadora", c: "#4a4260", group: "muebles" },
  { kind: "bed", label: "Cama", c: "#e8b04b", c2: "#f0c24b", group: "muebles" },
  { kind: "wardrobe", label: "Armario", c: "#3a3a3a", group: "muebles" },
  { kind: "vendingMachine", label: "Máquina expendedora", c: "#e85d75", group: "muebles" },
  { kind: "phone", label: "Teléfono", c: "#d0d5dd", group: "deco" },
  { kind: "arcade", label: "Máquina arcade", c: "#10b981", group: "deco" },
  { kind: "lamp", label: "Lámpara", c: "#f0c24b", group: "deco" },
  { kind: "watercooler", label: "Dispenser", c: "#9fd8ee", c2: "#e8f4ff", group: "deco" },
  { kind: "camera", label: "Cámara", c: "#4a4260", group: "deco" },
  { kind: "rug", label: "Alfombra", c: "#a8342f", c2: "#c2453c", group: "deco" }
];

export interface FloorPreset {
  id: string;
  label: string;
  paint: FloorPaint;
}

export const FLOOR_PRESETS: FloorPreset[] = [
  {
    id: "roble",
    label: "Roble cálido",
    paint: {
      base: "#8a5a36",
      a: "#b07a4e",
      b: "#a06c43",
      line: "#8a5a36",
      trim: "#6b4326",
      pattern: "wood"
    }
  },
  {
    id: "pizarra",
    label: "Pizarra fría",
    paint: {
      base: "#5f7f9e",
      a: "#d3e2ee",
      b: "#c2d4e4",
      line: "#9db8ce",
      trim: "#4a647d",
      pattern: "tile"
    }
  },
  {
    id: "salvia",
    label: "Verde salvia",
    paint: {
      base: "#6f8f7a",
      a: "#dce9dc",
      b: "#c9dbcb",
      line: "#a9c2ad",
      trim: "#4f6b58",
      pattern: "tile"
    }
  },
  {
    id: "rosa",
    label: "Rosa estudio",
    paint: {
      base: "#a06f88",
      a: "#eed6e2",
      b: "#e2c2d3",
      line: "#c99ab2",
      trim: "#7d4f66",
      pattern: "tile"
    }
  },
  {
    id: "marmol",
    label: "Mármol claro",
    paint: {
      base: "#b9b3a6",
      a: "#eeeae0",
      b: "#e2ddd1",
      line: "#c9c2b4",
      trim: "#8f887a",
      pattern: "tile"
    }
  },
  {
    id: "vino",
    label: "Alfombra vino",
    paint: {
      base: "#7d2a26",
      a: "#a8342f",
      b: "#9c2f2a",
      line: "#7d2a26",
      trim: "#5c1d1a",
      pattern: "carpet"
    }
  },
  {
    id: "nogal",
    label: "Nogal oscuro",
    paint: {
      base: "#5e3f2a",
      a: "#8a6a44",
      b: "#7d5a38",
      line: "#5e3f2a",
      trim: "#432c1d",
      pattern: "wood"
    }
  },
  {
    id: "arena",
    label: "Arena",
    paint: {
      base: "#b08a5e",
      a: "#e7d7b8",
      b: "#d6c1a0",
      line: "#c2a982",
      trim: "#8a6a4a",
      pattern: "tile"
    }
  }
];

export interface WallPreset {
  id: string;
  label: string;
  paint: WallPaint;
}

export const WALL_PRESETS: WallPreset[] = [
  {
    id: "crema",
    label: "Crema clásica",
    paint: {
      left: "#e3d2b4",
      right: "#f2e3c9",
      stripe: "#d9c5a3",
      trim: "#f8efdd",
      base: "#7d5232",
      rail: "#a9744a"
    }
  },
  {
    id: "cielo",
    label: "Azul cielo",
    paint: {
      left: "#d5e5f2",
      right: "#e7f2fb",
      stripe: "#c2d5e6",
      trim: "#f6fbff",
      base: "#37506a",
      rail: "#5f7f9e"
    }
  },
  {
    id: "rosa",
    label: "Rosa suave",
    paint: {
      left: "#eed6e2",
      right: "#f7e4ee",
      stripe: "#e2c2d3",
      trim: "#fdf3f8",
      base: "#a06f88",
      rail: "#c99ab2"
    }
  },
  {
    id: "salvia",
    label: "Verde salvia",
    paint: {
      left: "#d6e8dc",
      right: "#e6f2e8",
      stripe: "#c4ddd0",
      trim: "#f4fbf6",
      base: "#3d5a48",
      rail: "#6f8f7a"
    }
  },
  {
    id: "madera",
    label: "Madera cálida",
    paint: {
      left: "#e9d8bd",
      right: "#f7e9d2",
      stripe: "#dbc8a8",
      trim: "#fdf5e6",
      base: "#5e3f2a",
      rail: "#8a6a44"
    }
  },
  {
    id: "grafito",
    label: "Grafito",
    paint: {
      left: "#c9d2dc",
      right: "#dde5ee",
      stripe: "#b7c2cf",
      trim: "#f2f7fc",
      base: "#2f3c4c",
      rail: "#4d6076"
    }
  },
  {
    id: "menta",
    label: "Menta",
    paint: {
      left: "#d2eae6",
      right: "#e4f6f3",
      stripe: "#bcdcd7",
      trim: "#f4fffd",
      base: "#2c4a48",
      rail: "#4f7f7a"
    }
  }
];
