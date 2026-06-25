// ─── ID generators ───────────────────────────────────────────────────────────
let _nodeId = 1;
let _edgeId = 1;
export const newNodeId = () => `n${_nodeId++}`;
export const newEdgeId = () => `e${_edgeId++}`;

// ─── Geometry ─────────────────────────────────────────────────────────────────
export const NODE_W = 120;
export const NODE_H = 80;

export function nodeCenter(node) {
  return { x: node.x + NODE_W / 2, y: node.y + NODE_H / 2 };
}

export function edgePath(src, tgt) {
  const s = nodeCenter(src);
  const t = nodeCenter(tgt);
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const cx = s.x + dx * 0.5;
  const cy = s.y + dy * 0.5 - Math.abs(dx) * 0.12;
  return `M${s.x},${s.y} Q${cx},${cy} ${t.x},${t.y}`;
}

export function edgeMidpoint(src, tgt) {
  const s = nodeCenter(src);
  const t = nodeCenter(tgt);
  return { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 - Math.abs(t.x - s.x) * 0.06 };
}

// ─── Validity colors ─────────────────────────────────────────────────────────
export const VALIDITY_COLOR = {
  valid:   "#22c55e",
  invalid: "#ef4444",
  unknown: "#94a3b8",
};

export const VALIDITY_GLOW = {
  valid:   "rgba(34,197,94,0.55)",
  invalid: "rgba(239,68,68,0.55)",
  unknown: "rgba(148,163,184,0.3)",
};

export const VALIDITY_LABEL = {
  valid:   "✓ Valid Connection",
  invalid: "✗ Invalid Connection",
  unknown: "⚠ Unverified",
};

// ─── Auto-arrange grid layout ────────────────────────────────────────────────
export function gridArrange(nodes, cols = null) {
  const c = cols ?? Math.max(1, Math.ceil(Math.sqrt(nodes.length)));
  return nodes.map((n, i) => ({
    ...n,
    x: 80 + (i % c) * 200,
    y: 80 + Math.floor(i / c) * 180,
  }));
}

// ─── Clipboard helpers ───────────────────────────────────────────────────────
export function cloneNodes(nodes, offsetX = 36, offsetY = 36) {
  return nodes.map(n => ({ ...n, id: newNodeId(), x: n.x + offsetX, y: n.y + offsetY }));
}
