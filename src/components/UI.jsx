import { useState, useEffect } from "react";
import { nodeCenter, VALIDITY_COLOR, NODE_W, NODE_H } from "../utils/index.js";
import { getService } from "../data/awsServices.js";

// ─── ConnectionPreview ────────────────────────────────────────────────────────
// mouseCanvasPos is already in canvas-space (pan+zoom already applied upstream)
// The SVG it renders into is inside the scaled canvas-transform div, so we use
// canvas coords directly — NO extra pan/zoom math here.
export function ConnectionPreview({ connectingFrom, mouseCanvasPos, nodes }) {
  if (!connectingFrom || !mouseCanvasPos) return null;
  const src = nodes.find(n => n.id === connectingFrom);
  if (!src) return null;
  const s = nodeCenter(src);
  return (
    <line
      x1={s.x} y1={s.y}
      x2={mouseCanvasPos.x} y2={mouseCanvasPos.y}
      stroke="#f59e0b" strokeWidth={2} strokeDasharray="8 5"
      opacity={0.85} style={{ pointerEvents: "none" }}
    />
  );
}

// ─── Minimap ──────────────────────────────────────────────────────────────────
export function Minimap({ nodes, edges }) {
  if (!nodes.length) return null;
  const W = 188, H = 112;
  const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y);
  const minX = Math.min(...xs) - 30, minY = Math.min(...ys) - 30;
  const maxX = Math.max(...xs) + NODE_W + 30, maxY = Math.max(...ys) + NODE_H + 30;
  const sc = Math.min(W / (maxX - minX), H / (maxY - minY), 1);
  const tx = n => (n.x - minX) * sc;
  const ty = n => (n.y - minY) * sc;

  return (
    <div className="minimap">
      <div className="minimap-title">MINIMAP</div>
      <svg width={W} height={H}>
        {edges.map(e => {
          const s = nodes.find(n => n.id === e.source);
          const t = nodes.find(n => n.id === e.target);
          if (!s || !t) return null;
          return <line key={e.id}
            x1={tx(s) + NODE_W*sc/2} y1={ty(s) + NODE_H*sc/2}
            x2={tx(t) + NODE_W*sc/2} y2={ty(t) + NODE_H*sc/2}
            stroke={VALIDITY_COLOR[e.validity]} strokeWidth={0.9} opacity={0.6} />;
        })}
        {nodes.map(n => {
          const svc = getService(n.serviceId);
          return <rect key={n.id}
            x={tx(n)} y={ty(n)}
            width={NODE_W * sc} height={NODE_H * sc}
            rx={2} fill={svc?.color + "33"} stroke={svc?.color + "88"} strokeWidth={0.5} />;
        })}
      </svg>
    </div>
  );
}

// ─── Toast notification ───────────────────────────────────────────────────────
export function Toast({ toast }) {
  if (!toast) return null;
  const col = VALIDITY_COLOR[toast.validity] ?? "#94a3b8";
  const bg  = toast.validity === "valid"   ? "#0f2d1a"
             : toast.validity === "invalid" ? "#2d0f0f"
             : "#1a1f2d";
  return (
    <div className="toast" style={{ borderColor: col + "66", background: bg, color: col, boxShadow: `0 0 24px ${col}33` }}>
      <span className="toast-icon">{toast.validity === "valid" ? "✓" : toast.validity === "invalid" ? "✗" : "⚠"}</span>
      <span className="toast-text">{toast.message}</span>
    </div>
  );
}

// ─── StatusBar ────────────────────────────────────────────────────────────────
export function StatusBar({ nodes, edges, selected, zoom }) {
  const valid   = edges.filter(e => e.validity === "valid").length;
  const invalid = edges.filter(e => e.validity === "invalid").length;
  return (
    <div className="status-bar">
      <span>NODES <b>{nodes.length}</b></span>
      <span className="sb-sep">·</span>
      <span>EDGES <b>{edges.length}</b></span>
      <span className="sb-sep">·</span>
      <span style={{ color: "#22c55e" }}>VALID <b>{valid}</b></span>
      <span className="sb-sep">·</span>
      <span style={{ color: "#ef4444" }}>INVALID <b>{invalid}</b></span>
      <span className="sb-sep">·</span>
      <span>SELECTED <b>{selected}</b></span>
      <span style={{ marginLeft: "auto" }}>SCROLL → zoom · ALT+DRAG → pan · SHIFT+CLICK → multi-select · ESC → cancel</span>
    </div>
  );
}

// ─── EmptyHint ────────────────────────────────────────────────────────────────
export function EmptyHint() {
  return (
    <div className="empty-hint">
      <div className="empty-orb" />
      <h2 className="empty-title">☁ Drop AWS Services Here</h2>
      <p className="empty-sub">Drag services from the sidebar to begin designing your architecture</p>
      <div className="empty-tips">
        <span>+ icon → connect nodes</span>
        <span>Click edge → remove</span>
        <span>3D animations on connect</span>
      </div>
    </div>
  );
}

// ─── ConnectBanner ────────────────────────────────────────────────────────────
export function ConnectBanner({ active }) {
  if (!active) return null;
  return (
    <div className="connect-banner">
      <span className="banner-pulse" />
      Click target node to connect · ESC to cancel
    </div>
  );
}
