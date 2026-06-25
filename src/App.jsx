import { useState, useCallback, useRef, useEffect } from "react";

/* ── Data ── */
import { getService, validateConnection, getExplanation } from "./data/awsServices.js";

/* ── Hooks ── */
import { useHistory, useViewport, useSelection, useDrag } from "./hooks/index.js";

/* ── Utils ── */
import { newNodeId, newEdgeId, gridArrange, cloneNodes, NODE_W, NODE_H } from "./utils/index.js";

/* ── Components ── */
import { Sidebar }            from "./components/Sidebar.jsx";
import { Toolbar }            from "./components/Toolbar.jsx";
import { AwsNode }            from "./components/AwsNode.jsx";
import { EdgeLayer }          from "./components/EdgeLayer.jsx";
import { ConnectionPreview }  from "./components/UI.jsx";
import { Minimap }            from "./components/UI.jsx";
import { Toast }              from "./components/UI.jsx";
import { StatusBar }          from "./components/UI.jsx";
import { EmptyHint }          from "./components/UI.jsx";
import { ConnectBanner }      from "./components/UI.jsx";

/* ═══════════════════════════════════════════════════════════════════
   STYLES — all scoped inside the root component via a <style> tag
═══════════════════════════════════════════════════════════════════ */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Outfit:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#1e2d4a;border-radius:2px}

/* ── Root ── */
.arch-root{display:flex;flex-direction:column;height:100vh;background:#080d18;color:#e2e8f0;font-family:'IBM Plex Mono',monospace;overflow:hidden;user-select:none}

/* ── Layout ── */
.arch-body{display:flex;flex:1;overflow:hidden}

/* ── Sidebar ── */
.sidebar{width:248px;min-width:248px;background:#09101f;border-right:1px solid #1a2740;display:flex;flex-direction:column;overflow:hidden}
.sidebar-brand{padding:14px 14px 10px;border-bottom:1px solid #1a2740}
.brand-logo{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.brand-icon{font-size:22px;color:#FF9900}
.brand-title{font-family:'Outfit',sans-serif;font-size:14px;font-weight:600;color:#FF9900;letter-spacing:0.05em}
.brand-sub{font-size:9px;color:#475569;letter-spacing:0.08em;margin-top:1px}
.brand-stats{display:flex;gap:6px}
.stat-pill{background:#0f1e35;border:1px solid #1e3050;border-radius:12px;padding:3px 10px;font-size:9px;color:#64748b;letter-spacing:0.06em}
.stat-pill b{color:#94a3b8;font-weight:500}
.sidebar-hint{padding:7px 14px;font-size:9px;color:#334155;letter-spacing:0.07em;border-bottom:1px solid #1a2740}
.sidebar-services{flex:1;overflow-y:auto}
.cat-section{border-bottom:1px solid #111d30}
.cat-header{display:flex;align-items:center;gap:7px;padding:9px 14px;cursor:pointer;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:#475569;transition:all 0.15s}
.cat-header:hover{color:#94a3b8;background:#0d1a2e}
.cat-icon{font-size:11px;opacity:0.6}
.cat-name{flex:1;font-weight:500}
.cat-count{background:#151f35;border-radius:8px;padding:1px 6px;font-size:8px;color:#334155}
.cat-chevron{font-size:10px;transition:transform 0.2s;color:#334155}
.cat-items{padding:2px 0 6px}
.svc-item{display:flex;align-items:center;gap:9px;padding:6px 14px 6px 18px;cursor:grab;border-left:2px solid transparent;transition:all 0.15s}
.svc-item:hover{background:#0d1a2e;border-left-color:var(--accent)}
.svc-item:active{cursor:grabbing}
.svc-icon{width:26px;height:26px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0}
.svc-meta{flex:1;min-width:0}
.svc-name{display:block;font-family:'Outfit',sans-serif;font-size:11px;font-weight:500;color:#c8d5e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.svc-desc{display:block;font-size:8px;color:#3d5270;margin-top:1px}
.svc-drag{font-size:12px;color:#1e2d4a;flex-shrink:0}
.sidebar-legend{padding:10px 14px;border-top:1px solid #1a2740}
.legend-title{font-size:8px;letter-spacing:0.1em;text-transform:uppercase;color:#334155;margin-bottom:7px}
.legend-row{display:flex;align-items:center;gap:7px;margin-bottom:5px}
.legend-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.legend-text{font-size:9px;color:#475569}

/* ── Toolbar ── */
.toolbar{display:flex;align-items:center;gap:5px;padding:7px 12px;background:#09101f;border-bottom:1px solid #1a2740;flex-wrap:wrap}
.tb-group{display:flex;gap:4px}
.tb-btn{padding:4px 10px;background:#101c32;border:1px solid #1e3050;border-radius:5px;color:#7a8fa8;font-size:9px;cursor:pointer;font-family:'IBM Plex Mono',monospace;letter-spacing:0.05em;transition:all 0.15s;white-space:nowrap}
.tb-btn:hover:not(.tb-disabled){background:#162744;color:#c8d5e8;border-color:#2d4f7a}
.tb-btn:active:not(.tb-disabled){transform:scale(0.97)}
.tb-btn.tb-disabled{opacity:0.35;cursor:not-allowed}
.tb-btn.tb-active{background:#0f2d4a;color:#38bdf8;border-color:#0369a1}
.tb-sep{width:1px;height:20px;background:#1a2740;margin:0 3px}
.tb-right{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:9px;color:#334155}
.tb-stat{color:#475569}
.tb-stat-sep{color:#1e2d4a}

/* ── Canvas ── */
.canvas-wrap{flex:1;position:relative;overflow:hidden;background:#080d18}
.canvas-grid{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}
.canvas-transform{position:absolute;top:0;left:0;transform-origin:0 0;will-change:transform}

/* ── Node ── */
.aws-node{position:absolute;cursor:pointer}
.node-card{width:120px;height:80px;background:#0b1829;border:1px solid #1e3050;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;position:relative;overflow:hidden;transform-style:preserve-3d}
.node-accent{position:absolute;top:0;left:0;right:0;height:2px;opacity:0.8}
.node-shimmer{position:absolute;inset:0;background:linear-gradient(135deg,#ffffff06 0%,transparent 50%,#ffffff04 100%);pointer-events:none;transition:opacity 0.2s}
.node-icon{font-size:20px;line-height:1;z-index:1}
.node-name{font-family:'Outfit',sans-serif;font-size:11px;font-weight:600;color:#c8d5e8;z-index:1;text-align:center}
.node-desc{font-size:8px;color:#3d5270;z-index:1;text-align:center}
.node-badge{position:absolute;bottom:4px;right:4px;font-size:7px;letter-spacing:0.06em;padding:1px 5px;border-radius:4px;font-family:'IBM Plex Mono',monospace}
.connect-handle{position:absolute;right:-9px;top:50%;transform:translateY(-50%);width:18px;height:18px;background:#3b82f6;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;cursor:crosshair;z-index:20;border:1px solid #1d4ed8;box-shadow:0 0 10px #3b82f655;transition:opacity 0.15s}
.connect-handle:hover{background:#60a5fa;transform:translateY(-50%) scale(1.2)}
.delete-handle{position:absolute;left:-8px;top:-8px;width:16px;height:16px;background:#ef4444;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;cursor:pointer;z-index:20;border:1px solid #b91c1c;transition:opacity 0.15s}
.delete-handle:hover{background:#f87171;transform:scale(1.15)}

/* ── Connection banner ── */
.connect-banner{position:absolute;top:12px;left:50%;transform:translateX(-50%);background:#111f0a;border:1px solid #3a5c1a;border-radius:20px;padding:6px 18px;font-size:10px;color:#86efac;z-index:100;white-space:nowrap;display:flex;align-items:center;gap:8px;font-family:'Outfit',sans-serif}
.banner-pulse{width:7px;height:7px;border-radius:50%;background:#22c55e;animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 #22c55e66}50%{opacity:0.7;box-shadow:0 0 0 6px #22c55e00}}

/* ── Minimap ── */
.minimap{position:absolute;bottom:40px;right:14px;background:#09101f;border:1px solid #1a2740;border-radius:8px;padding:7px;pointer-events:none}
.minimap-title{font-size:8px;color:#334155;letter-spacing:0.1em;margin-bottom:5px}

/* ── Toast ── */
.toast{position:fixed;bottom:44px;left:50%;transform:translateX(-50%);border:1px solid;border-radius:8px;padding:10px 18px;font-size:11px;z-index:9999;display:flex;align-items:center;gap:8px;max-width:380px;font-family:'Outfit',sans-serif;animation:slideUp 0.25s ease}
.toast-icon{font-size:14px;flex-shrink:0}
.toast-text{line-height:1.4}
@keyframes slideUp{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

/* ── Status bar ── */
.status-bar{padding:4px 14px;background:#06090f;border-top:1px solid #1a2740;font-size:8px;color:#334155;display:flex;align-items:center;gap:10px;letter-spacing:0.05em;flex-wrap:wrap}
.status-bar b{font-weight:500}
.sb-sep{color:#1a2740}

/* ── Empty hint ── */
.empty-hint{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none}
.empty-orb{width:80px;height:80px;border-radius:50%;border:1px solid #1e3050;margin:0 auto 20px;position:relative;animation:orbSpin 12s linear infinite}
.empty-orb::after{content:'☁';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:28px;color:#1e3050}
@keyframes orbSpin{to{transform:rotate(360deg)}}
.empty-title{font-family:'Outfit',sans-serif;font-size:18px;font-weight:500;color:#253550;margin-bottom:8px}
.empty-sub{font-size:10px;color:#1e2d4a;line-height:1.7;margin-bottom:14px}
.empty-tips{display:flex;gap:14px;justify-content:center;font-size:9px;color:#1e3050;flex-wrap:wrap}
.empty-tips span{background:#0b1626;border:1px solid #1a2740;border-radius:12px;padding:3px 10px}

/* ── Zoom badge ── */
.zoom-badge{position:absolute;bottom:40px;left:50%;transform:translateX(-50%);background:#09101fcc;border:1px solid #1a2740;border-radius:12px;padding:3px 12px;font-size:9px;color:#334155;pointer-events:none;backdrop-filter:blur(4px)}
`;

/* ═══════════════════════════════════════════════════════════════════
   APP
═══════════════════════════════════════════════════════════════════ */
let _toastTimer = null;

export default function App() {
  /* ── State ── */
  const [nodes,           setNodes]         = useState([]);
  const [edges,           setEdges]         = useState([]);
  const [clipboard,       setClipboard]     = useState([]);
  const [connectFrom,     setConnectFrom]   = useState(null);
  const [mousePos,        setMousePos]      = useState(null);   // screen coords (unused now)
  const [mouseCanvasPos,  setMouseCanvasPos] = useState(null);  // canvas coords for preview line
  const [toast,           setToast]         = useState(null);
  const [showMinimap,     setShowMinimap]   = useState(true);

  /* ── Hooks ── */
  const history   = useHistory();
  const viewport  = useViewport();
  const selection = useSelection();
  const drag      = useDrag();

  const canvasRef = useRef(null);
  const isPanningRef = useRef(false);

  /* ── Toast helper ── */
  const showToast = useCallback((message, validity) => {
    setToast({ message, validity });
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => setToast(null), 3800);
  }, []);

  /* ── Commit changes (also pushes to undo history) ── */
  const commit = useCallback((newNodes, newEdges) => {
    setNodes(newNodes);
    setEdges(newEdges);
    history.push(newNodes, newEdges);
  }, [history]);

  /* ── Drop service from sidebar ── */
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const serviceId = e.dataTransfer.getData("serviceId");
    if (!serviceId) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pos = viewport.clientToCanvas(e.clientX, e.clientY, rect);
    const newNode = { id: newNodeId(), serviceId, x: pos.x - 60, y: pos.y - 40 };
    const nn = [...nodes, newNode];
    commit(nn, edges);
  }, [nodes, edges, viewport, commit]);

  /* ── Delete node ── */
  const deleteNode = useCallback((nodeId) => {
    const nn = nodes.filter(n => n.id !== nodeId);
    const ne = edges.filter(e => e.source !== nodeId && e.target !== nodeId);
    commit(nn, ne);
    selection.clear();
  }, [nodes, edges, commit, selection]);

  /* ── Delete edge ── */
  const deleteEdge = useCallback((edgeId) => {
    commit(nodes, edges.filter(e => e.id !== edgeId));
  }, [nodes, edges, commit]);

  /* ── Delete selected nodes ── */
  const deleteSelected = useCallback(() => {
    if (!selection.selected.size) return;
    const ids = selection.selected;
    const nn = nodes.filter(n => !ids.has(n.id));
    const ne = edges.filter(e => !ids.has(e.source) && !ids.has(e.target));
    commit(nn, ne);
    selection.clear();
  }, [nodes, edges, selection, commit]);

  /* ── Copy / Paste ── */
  const doCopy = useCallback(() => {
    setClipboard(nodes.filter(n => selection.selected.has(n.id)));
  }, [nodes, selection]);

  const doPaste = useCallback(() => {
    if (!clipboard.length) return;
    const nn2 = cloneNodes(clipboard);
    const next = [...nodes, ...nn2];
    commit(next, edges);
    selection.selectAll(nn2.map(n => n.id));
  }, [clipboard, nodes, edges, commit, selection]);

  /* ── Undo / Redo ── */
  const doUndo = useCallback(() => history.undo(setNodes, setEdges), [history]);
  const doRedo = useCallback(() => history.redo(setNodes, setEdges), [history]);

  /* ── Auto-arrange ── */
  const autoArrange = useCallback(() => {
    const nn = gridArrange(nodes);
    commit(nn, edges);
  }, [nodes, edges, commit]);

  /* ── Canvas mouse handlers ── */
  const onCanvasMouseDown = useCallback((e) => {
    const isCanvas = e.target === canvasRef.current || e.target.classList.contains("canvas-grid") || e.target.tagName === "svg";
    if (isCanvas) {
      selection.clear();
      setConnectFrom(null);
      if (e.altKey || e.button === 1) {
        isPanningRef.current = true;
        viewport.startPan(e);
      }
    }
  }, [selection, viewport]);

  const onCanvasMouseMove = useCallback((e) => {
    if (isPanningRef.current) { viewport.movePan(e); return; }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pos = viewport.clientToCanvas(e.clientX, e.clientY, rect);
    setMouseCanvasPos(pos);   // canvas-space coords, no extra transform needed
    drag.moveDrag(pos, setNodes);
  }, [viewport, drag]);

  const onCanvasMouseUp = useCallback(() => {
    if (isPanningRef.current) { isPanningRef.current = false; viewport.endPan(); }
    const wasDragging = drag.endDrag();
    if (wasDragging) history.push(nodes, edges);
  }, [drag, history, nodes, edges, viewport]);

  const onWheel = useCallback((e) => {
    e.preventDefault();
    viewport.applyZoom(e.deltaY);
  }, [viewport]);

  /* ── Node mouse events ── */
  const onNodeMouseDown = useCallback((e, nodeId) => {
    if (connectFrom) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pos = viewport.clientToCanvas(e.clientX, e.clientY, rect);
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    drag.startDrag(nodeId, pos, node);
    selection.select(nodeId, e.shiftKey);
  }, [connectFrom, viewport, nodes, drag, selection]);

  const onNodeClick = useCallback((e, nodeId) => {
    if (!connectFrom) return;
    if (connectFrom === nodeId) { setConnectFrom(null); return; }
    const src = nodes.find(n => n.id === connectFrom);
    const tgt = nodes.find(n => n.id === nodeId);
    if (!src || !tgt) return;
    const already = edges.some(ex => (ex.source === connectFrom && ex.target === nodeId) || (ex.source === nodeId && ex.target === connectFrom));
    if (!already) {
      const validity = validateConnection(src.serviceId, tgt.serviceId);
      const newEdge  = { id: newEdgeId(), source: connectFrom, target: nodeId, validity };
      const ne = [...edges, newEdge];
      commit(nodes, ne);
      showToast(getExplanation(src.serviceId, tgt.serviceId, validity), validity);
    }
    setConnectFrom(null);
  }, [connectFrom, nodes, edges, commit, showToast]);

  const startConnect = useCallback((e, nodeId) => {
    setConnectFrom(nodeId);
  }, []);

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.metaKey || e.ctrlKey;
      if (ctrl && e.key === "z") { e.preventDefault(); doUndo(); }
      if (ctrl && e.key === "y") { e.preventDefault(); doRedo(); }
      if (ctrl && e.key === "c") { e.preventDefault(); doCopy(); }
      if (ctrl && e.key === "v") { e.preventDefault(); doPaste(); }
      if ((e.key === "Delete" || e.key === "Backspace") && document.activeElement === document.body) deleteSelected();
      if (e.key === "Escape")   setConnectFrom(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  /* ─────────────────────────── RENDER ─────────────────────────── */
  const { pan, zoom } = viewport;

  return (
    <>
      <style>{STYLES}</style>
      <div className="arch-root">
        <div className="arch-body">

          {/* Sidebar */}
          <Sidebar nodeCount={nodes.length} edgeCount={edges.length} />

          {/* Main column */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

            {/* Toolbar */}
            <Toolbar
              onUndo={doUndo} onRedo={doRedo}
              canUndo={history.canUndo} canRedo={history.canRedo}
              onCopy={doCopy} onPaste={doPaste} onDelete={deleteSelected}
              hasPaste={clipboard.length > 0} hasSelection={selection.selected.size > 0}
              onAutoArrange={autoArrange}
              onResetView={viewport.resetView}
              onClear={() => commit([], [])}
              showMinimap={showMinimap} onToggleMinimap={() => setShowMinimap(v => !v)}
              zoom={zoom} nodeCount={nodes.length} edgeCount={edges.length}
            />

            {/* Canvas */}
            <div
              className="canvas-wrap"
              ref={canvasRef}
              onMouseDown={onCanvasMouseDown}
              onMouseMove={onCanvasMouseMove}
              onMouseUp={onCanvasMouseUp}
              onMouseLeave={onCanvasMouseUp}
              onWheel={onWheel}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              style={{ cursor: isPanningRef.current ? "grabbing" : connectFrom ? "crosshair" : "default" }}
            >
              {/* Dot grid */}
              <svg className="canvas-grid" style={{ pointerEvents: "none" }}>
                <defs>
                  <pattern id="dots" width={38 * zoom} height={38 * zoom} patternUnits="userSpaceOnUse"
                    patternTransform={`translate(${pan.x % (38 * zoom)},${pan.y % (38 * zoom)})`}>
                    <circle cx={38 * zoom} cy={38 * zoom} r="0.85" fill="#1a2744" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#dots)" />
              </svg>

              {/* Transformed scene */}
              <div className="canvas-transform" style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})`, transformOrigin: "0 0" }}>
                {/* Edges SVG (behind nodes) */}
                <svg style={{ position: "absolute", inset: 0, width: "20000px", height: "20000px", overflow: "visible", pointerEvents: "none" }}>
                  <EdgeLayer edges={edges} nodes={nodes} onDeleteEdge={deleteEdge} />
                  {/* Connection preview line */}
                  <ConnectionPreview
                    connectingFrom={connectFrom}
                    mouseCanvasPos={mouseCanvasPos}
                    nodes={nodes}
                  />
                </svg>

                {/* Nodes */}
                {nodes.map(node => (
                  <AwsNode
                    key={node.id}
                    node={node}
                    isSelected={selection.selected.has(node.id)}
                    isConnecting={!!connectFrom}
                    isConnectSource={connectFrom === node.id}
                    onMouseDown={onNodeMouseDown}
                    onClick={onNodeClick}
                    onStartConnect={startConnect}
                    onDelete={deleteNode}
                  />
                ))}
              </div>

              {/* Empty state */}
              {nodes.length === 0 && <EmptyHint />}

              {/* Connect mode banner */}
              <ConnectBanner active={!!connectFrom} />

              {/* Minimap */}
              {showMinimap && <Minimap nodes={nodes} edges={edges} />}

              {/* Zoom badge */}
              <div className="zoom-badge">{Math.round(zoom * 100)}%</div>
            </div>

            {/* Status bar */}
            <StatusBar nodes={nodes} edges={edges} selected={selection.selected.size} zoom={zoom} />
          </div>
        </div>

        {/* Toast */}
        <Toast toast={toast} />
      </div>
    </>
  );
}
