import { useState } from "react";
import { store, useUI } from "../state/store";
import { dpad, worldBus } from "../state/worldBus";
import { Icon } from "./Icon";

export function Toast() {
  const ui = useUI();
  if (!ui.toast) return null;
  return (
    <div className={`toast ${ui.toast.kind}`} key={ui.toast.id} role="status">
      <span className="toast-dot" />
      {ui.toast.text}
    </div>
  );
}

export function DPad() {
  const press = (key: keyof typeof dpad, on: boolean) => {
    dpad[key] = on;
  };
  const btn = (key: keyof typeof dpad, label: string, area: string) => (
    <button
      type="button"
      className="dpad-btn"
      style={{ gridArea: area }}
      onPointerDown={(e) => {
        e.preventDefault();
        press(key, true);
      }}
      onPointerUp={() => press(key, false)}
      onPointerLeave={() => press(key, false)}
      onPointerCancel={() => press(key, false)}
      aria-label={`Mover ${label}`}
    >
      {label}
    </button>
  );

  return (
    <div className="dpad" aria-label="Controles táctiles">
      {btn("up", "▲", "up")}
      {btn("left", "◀", "left")}
      {btn("down", "▼", "down")}
      {btn("right", "▶", "right")}
      <button
        type="button"
        className="dpad-btn action"
        style={{ gridArea: "mid" }}
        onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "e" }))}
      >
        E
      </button>
    </div>
  );
}

export function TopBar({
  onOpenPisos,
  onOpenAgents
}: {
  onOpenPisos: () => void;
  onOpenAgents: () => void;
}) {
  const ui = useUI();
  return (
    <div className="topbar">
      <div className="topbar-brand">
        <span className="mini-logo">PW</span>
        <div>
          <strong>PIXELWORKS</strong>
          <small>OFICINA VIRTUAL · DEMO</small>
        </div>
      </div>
      <div className="topbar-actions">
        <button type="button" className="top-btn" onClick={onOpenPisos}>
          <Icon name="floors" size={13} /> Pisos
        </button>
        <button type="button" className="top-btn" onClick={onOpenAgents}>
          <Icon name="agents" size={13} /> Agentes
        </button>
        <button
          type="button"
          className={`top-btn${ui.editMode ? " on" : ""}`}
          onClick={() => {
            if (ui.editMode) {
              store.setPanel("editor");
              return;
            }
            store.beginEdit(ui.roomId ?? "recepcion");
          }}
        >
          <Icon name="spark" size={13} /> {ui.editMode ? "Editando" : "Editar"}
        </button>
        <button
          type="button"
          className="top-btn ghost"
          onClick={() => store.setPanel("tareas")}
        >
          <Icon name="tasks" size={13} /> Aprobaciones
        </button>
      </div>
      <span className="topbar-clock">
        PISO {ui.floor + 1}
      </span>
    </div>
  );
}

/** Barra de chat de la sala, estilo Habbo. Habla por burbuja sobre tu avatar. */
export function ChatBar() {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  const send = () => {
    const clean = text.trim();
    if (!clean) return;
    worldBus.chat(clean.slice(0, 140));
    setText("");
  };

  return (
    <form
      className={`chatbar${open ? " open" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <span className="chatbar-avatar" aria-hidden="true" />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        placeholder="Escribe y pulsa Enter para hablar…"
        aria-label="Mensaje de la sala"
        maxLength={140}
      />
      <button type="submit" className="chatbar-send" aria-label="Enviar mensaje">
        <Icon name="arrow" size={13} />
      </button>
    </form>
  );
}

