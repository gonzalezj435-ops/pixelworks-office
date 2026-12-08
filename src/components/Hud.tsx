import { ROOMS } from "../data/content";
import {
  pendingApprovals,
  store,
  unreadMessages,
  useUI
} from "../state/store";
import type { PanelId } from "../types";
import { Icon, type IconKey } from "./Icon";
import Portrait from "./Portrait";

const NAV: { id: Exclude<PanelId, null>; label: string; icon: IconKey }[] = [
  { id: "pisos", label: "Pisos", icon: "floors" },
  { id: "agentes", label: "Agentes", icon: "agents" },
  { id: "tareas", label: "Tareas", icon: "tasks" },
  { id: "mensajes", label: "Mensajes", icon: "mail" },
  { id: "calendario", label: "Calendario", icon: "calendar" },
  { id: "salir", label: "Salir", icon: "exit" }
];

export default function Hud() {
  const ui = useUI();
  const room = ROOMS.find((r) => r.id === ui.roomId);
  const approvals = pendingApprovals(ui);
  const unread = unreadMessages(ui);

  const badgeFor = (id: Exclude<PanelId, null>) => {
    if (id === "tareas" && approvals > 0) return approvals;
    if (id === "mensajes" && unread > 0) return unread;
    return 0;
  };

  return (
    <aside className="hud">
      <div className="hud-brand">
        <div className="hud-logo" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="hud-brand-text">
          <strong>PIXELWORKS</strong>
          <small>AGENCIA DE IA CREATIVA</small>
        </div>
        <div className="demo-chip" title="Datos y agentes simulados en local">
          DEMO
        </div>
      </div>

      <section className="hud-profile">
        <div className="portrait-frame">
          <Portrait size={52} />
          <span className="online-dot" />
        </div>
        <div className="profile-text">
          <span className="profile-kicker">MI OFICINA</span>
          <strong>Jose · Fundador</strong>
          <small>En la agencia · modo local</small>
        </div>
      </section>

      <div className="hud-location">
        <span className="tag">PISO {ui.floor + 1}</span>
        <span className="loc-name">{room?.name ?? "Explorando"}</span>
      </div>

      <nav className="hud-nav" aria-label="Navegación de la oficina">
        {NAV.map((item) => {
          const active = ui.panel === item.id;
          const badge = badgeFor(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn${active ? " active" : ""}${item.id === "salir" ? " danger" : ""}`}
              onClick={() => store.setPanel(active ? null : item.id)}
            >
              <span className="nav-icon">
                <Icon name={item.icon} size={15} />
              </span>
              <span className="nav-label">{item.label}</span>
              {badge > 0 && <span className="nav-badge">{badge}</span>}
            </button>
          );
        })}
      </nav>

      {approvals > 0 && (
        <button
          type="button"
          className="approval-callout"
          onClick={() => store.setPanel("tareas")}
        >
          <span className="callout-dot" />
          <span>
            <strong>{approvals} aprobaciones pendientes</strong>
            <small>Los agentes están bloqueados esperando tu decisión.</small>
          </span>
          <Icon name="arrow" size={14} />
        </button>
      )}

      <div className="hud-hint">
        <kbd>WASD</kbd> mover · <kbd>E</kbd> interactuar · <kbd>P</kbd> pisos
      </div>

      <footer className="hud-foot">
        <span className="pulse" /> Datos locales · sin integraciones reales
      </footer>
    </aside>
  );
}
