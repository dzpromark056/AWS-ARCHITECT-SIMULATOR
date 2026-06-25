import { useState } from "react";
import { AWS_SERVICES } from "../data/awsServices.js";

const CATEGORY_ICONS = {
  Compute: "⬡", Storage: "▲", Database: "⊙",
  Networking: "⬡", Security: "⚿", Messaging: "◈", Monitoring: "◎",
};

function ServiceItem({ svc }) {
  return (
    <div
      className="svc-item"
      draggable
      onDragStart={e => e.dataTransfer.setData("serviceId", svc.id)}
      title={svc.desc}
      style={{ "--accent": svc.color }}
    >
      <div className="svc-icon" style={{ background: svc.bg, color: svc.color, border: `1px solid ${svc.color}55` }}>
        {svc.icon}
      </div>
      <div className="svc-meta">
        <span className="svc-name">{svc.name}</span>
        <span className="svc-desc">{svc.desc}</span>
      </div>
      <span className="svc-drag">⠿</span>
    </div>
  );
}

function CategorySection({ name, services }) {
  const [open, setOpen] = useState(name === "Compute" || name === "Networking");
  return (
    <div className="cat-section">
      <div className="cat-header" onClick={() => setOpen(o => !o)}>
        <span className="cat-icon">{CATEGORY_ICONS[name] ?? "◆"}</span>
        <span className="cat-name">{name}</span>
        <span className="cat-count">{services.length}</span>
        <span className="cat-chevron" style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
      </div>
      {open && (
        <div className="cat-items">
          {services.map(s => <ServiceItem key={s.id} svc={s} />)}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ nodeCount, edgeCount }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <span className="brand-icon">☁</span>
          <div>
            <div className="brand-title">AWS Cloud Virtual</div>
            <div className="brand-sub">Cloud Design Studio</div>
          </div>
        </div>
        <div className="brand-stats">
          <div className="stat-pill">{nodeCount} <span>nodes</span></div>
          <div className="stat-pill">{edgeCount} <span>links</span></div>
        </div>
      </div>

      <div className="sidebar-hint">
        <span>⟵</span> Drag services onto canvas
      </div>

      <div className="sidebar-services">
        {Object.entries(AWS_SERVICES).map(([cat, svcs]) => (
          <CategorySection key={cat} name={cat} services={svcs} />
        ))}
      </div>

      <div className="sidebar-legend">
        <div className="legend-title">Connection Validity</div>
        {[["#22c55e","Valid – AWS best practice"],["#ef4444","Invalid – architecture violation"],["#94a3b8","Unknown – not catalogued"]].map(([c, l]) => (
          <div key={c} className="legend-row">
            <span className="legend-dot" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
            <span className="legend-text">{l}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
