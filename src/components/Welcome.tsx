import { useEffect, useRef, useState } from "react";
import { DESIGN_H, DESIGN_W } from "../engine/iso";
import { drawStaticScene } from "../engine/building";
import { store, pendingApprovals, useUI } from "../state/store";

export default function Welcome() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const ui = useUI();
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const build = () => {
      if (cancelled) return;
      const cv = ref.current;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      drawStaticScene(ctx);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    else build();
    return () => {
      cancelled = true;
    };
  }, []);

  function enter() {
    if (entering) return;
    setEntering(true);
    window.setTimeout(() => store.enter(), 1000);
  }

  return (
    <div className={`welcome${entering ? " entering" : ""}`}>
      <div className="welcome-bg">
        <canvas ref={ref} width={DESIGN_W} height={DESIGN_H} />
        <div className="welcome-shade" />
        <div className="welcome-scan" />
      </div>

      <div className="welcome-content">
        <div className="welcome-brand">
          <div className="welcome-logo" aria-hidden="true">
            <span /><span /><span /><span />
          </div>
          <div>
            <h1>PIXELWORKS</h1>
            <p className="welcome-tag">AGENCIA DE IA CREATIVA</p>
          </div>
        </div>

        <p className="welcome-lead">
          Tu agencia late en una oficina virtual. Recorre las cuatro plantas,
          habla con tus agentes de IA y decide lo que se publica, se envía o se
          presupuesta.
        </p>

        <div className="welcome-points">
          <span><b>4</b> plantas habitables</span>
          <span><b>4</b> agentes autónomos</span>
          <span><b>3</b> cuentas de cliente</span>
        </div>

        <button
          type="button"
          className="enter-btn"
          onClick={enter}
          disabled={entering}
        >
          <span className="enter-arrow">▶</span> Entrar a mi agencia
        </button>

        <div className="welcome-meta">
          <span className="pulse" />
          {pendingApprovals(ui) > 0
            ? `${pendingApprovals(ui)} aprobaciones te esperan dentro`
            : "Todo listo para empezar"}
        </div>

        <p className="welcome-note">
          Demostración interactiva · datos y agentes simulados en tu navegador.
          Ninguna integración externa está conectada todavía.
        </p>
      </div>

      <div className="welcome-side">
        <div className="side-card">
          <span className="side-kicker">HOY EN LA AGENCIA</span>
          <ul>
            <li><i className="dot green" /> Alex prepara el calendario de Inmobiliaria</li>
            <li><i className="dot amber" /> Max analiza el informe de Restaurante</li>
            <li><i className="dot pink" /> Luna rediseña el catálogo de Tienda Tech</li>
            <li><i className="dot red" /> Nova espera aprobación de presupuesto</li>
          </ul>
        </div>
      </div>

      {entering && (
        <div className="enter-transition" role="status" aria-live="polite">
          <div className="enter-transition-inner">
            <div className="enter-transition-logo">
              <span /><span /><span /><span />
            </div>
            <div className="enter-transition-text">ABRIENDO PIXELWORKS…</div>
            <div className="enter-progress"><i /></div>
            <div className="enter-transition-sub">PISO 1 · RECEPCIÓN</div>
          </div>
        </div>
      )}
    </div>
  );
}
