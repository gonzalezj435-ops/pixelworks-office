import { useEffect } from "react";
import GameCanvas from "./components/GameCanvas";
import Hud from "./components/Hud";
import PanelLayer from "./components/Panels";
import Welcome from "./components/Welcome";
import { DPad, Toast, TopBar, ChatBar } from "./components/Overlays";
import { store, useUI } from "./state/store";
import { worldBus } from "./state/worldBus";
import { startLiveBridge } from "./state/live";
import { ROOMS } from "./data/content";

const FLOOR_RAIL = [
  { floor: 3, room: "agentes", label: "4" },
  { floor: 2, room: "inmobiliaria", label: "3" },
  { floor: 1, room: "aprobaciones", label: "2" },
  { floor: 0, room: "recepcion", label: "PB" }
];

export default function App() {
  const ui = useUI();
  const online = ui.liveAgents.filter((a) => a.presence === "online").length;

  useEffect(() => {
    document.body.classList.toggle("in-office", ui.entered);
  }, [ui.entered]);

  useEffect(() => {
    if (!ui.entered) return;
    return startLiveBridge();
  }, [ui.entered]);

  if (!ui.entered) return <Welcome />;

  return (
    <div className="office">
      <div className="world-col">
        <TopBar
          onOpenPisos={() => store.setPanel("pisos")}
          onOpenAgents={() => store.setPanel("agentes")}
        />

        <main className={`world-wrap${ui.panel === "editor" ? " editor-open" : ""}`}>
          <div className="world-frame">
            <GameCanvas />
            <div className="frame-tl" />
            <div className="frame-tr" />
            <div className="frame-bl" />
            <div className="frame-br" />

            <div className="floor-rail" aria-label="Cambio rápido de piso">
              {FLOOR_RAIL.map((f) => (
                <button
                  key={f.floor}
                  type="button"
                  className={`rail-btn${ui.floor === f.floor ? " on" : ""}`}
                  onClick={() => {
                    worldBus.travel(f.room);
                    store.setPanel(null);
                  }}
                  title={`Ir al piso ${f.label}`}
                >
                  {f.label}
                  {f.room === "agentes" && online > 0 && (
                    <i className="rail-live" title={`${online} agentes en línea`}>
                      {online}
                    </i>
                  )}
                </button>
              ))}
            </div>

            <div className="world-tip">
              <span className="pulse" /> Haz clic en el suelo o en los muebles · WASD para moverte
            </div>

            <div className="room-plaque">
              <span className="room-plaque-floor">PISO {ui.floor + 1}</span>
              <span className="room-plaque-name">
                {ROOMS.find((r) => r.id === ui.roomId)?.name ?? "Oficina"}
              </span>
            </div>

            <ChatBar />
          </div>
        </main>
      </div>

      <Hud />
      <PanelLayer />
      <Toast />
      <DPad />
    </div>
  );
}
