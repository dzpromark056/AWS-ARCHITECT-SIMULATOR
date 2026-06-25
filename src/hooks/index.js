import { useState, useCallback, useRef } from "react";

// ─── useHistory ───────────────────────────────────────────────────────────────
export function useHistory(initialNodes = [], initialEdges = []) {
  const [stack, setStack]   = useState([{ nodes: initialNodes, edges: initialEdges }]);
  const [index, setIndex]   = useState(0);

  const push = useCallback((nodes, edges) => {
    const snapshot = { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) };
    setStack(s => [...s.slice(0, index + 1), snapshot].slice(-60));
    setIndex(i => Math.min(i + 1, 59));
  }, [index]);

  const undo = useCallback((setNodes, setEdges) => {
    if (index <= 0) return;
    const prev = stack[index - 1];
    setNodes(prev.nodes);
    setEdges(prev.edges);
    setIndex(i => i - 1);
  }, [stack, index]);

  const redo = useCallback((setNodes, setEdges) => {
    if (index >= stack.length - 1) return;
    const next = stack[index + 1];
    setNodes(next.nodes);
    setEdges(next.edges);
    setIndex(i => i + 1);
  }, [stack, index]);

  return { push, undo, redo, canUndo: index > 0, canRedo: index < stack.length - 1 };
}

// ─── useViewport ─────────────────────────────────────────────────────────────
export function useViewport() {
  const [pan,  setPan]  = useState({ x: 60, y: 60 });
  const [zoom, setZoom] = useState(1);
  const panStart = useRef(null);

  const startPan = useCallback((e) => {
    panStart.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
  }, [pan]);

  const movePan = useCallback((e) => {
    if (!panStart.current) return;
    setPan({ x: panStart.current.px + e.clientX - panStart.current.mx,
              y: panStart.current.py + e.clientY - panStart.current.my });
  }, []);

  const endPan  = useCallback(() => { panStart.current = null; }, []);

  const applyZoom = useCallback((delta) => {
    setZoom(z => Math.max(0.18, Math.min(3.2, z * (delta > 0 ? 0.9 : 1.1))));
  }, []);

  const clientToCanvas = useCallback((cx, cy, rect) => ({
    x: (cx - rect.left - pan.x) / zoom,
    y: (cy - rect.top  - pan.y) / zoom,
  }), [pan, zoom]);

  const resetView = useCallback(() => { setPan({ x: 60, y: 60 }); setZoom(1); }, []);

  return { pan, zoom, startPan, movePan, endPan, applyZoom, clientToCanvas, resetView };
}

// ─── useSelection ────────────────────────────────────────────────────────────
export function useSelection() {
  const [selected, setSelected] = useState(new Set());

  const select   = useCallback((id, multi = false) =>
    setSelected(s => { const n = multi ? new Set(s) : new Set(); n.has(id) && multi ? n.delete(id) : n.add(id); return n; }), []);
  const clear    = useCallback(() => setSelected(new Set()), []);
  const selectAll = useCallback((ids) => setSelected(new Set(ids)), []);

  return { selected, select, clear, selectAll };
}

// ─── useDrag ─────────────────────────────────────────────────────────────────
export function useDrag() {
  const drag = useRef(null); // { nodeId, ox, oy }

  const startDrag = useCallback((nodeId, canvasPos, node) => {
    drag.current = { nodeId, ox: canvasPos.x - node.x, oy: canvasPos.y - node.y };
  }, []);

  const moveDrag = useCallback((canvasPos, setNodes) => {
    if (!drag.current) return false;
    const { nodeId, ox, oy } = drag.current;
    setNodes(ns => ns.map(n => n.id === nodeId ? { ...n, x: canvasPos.x - ox, y: canvasPos.y - oy } : n));
    return true;
  }, []);

  const endDrag = useCallback(() => {
    const wasDragging = !!drag.current;
    drag.current = null;
    return wasDragging;
  }, []);

  const isDragging = () => !!drag.current;

  return { startDrag, moveDrag, endDrag, isDragging };
}
