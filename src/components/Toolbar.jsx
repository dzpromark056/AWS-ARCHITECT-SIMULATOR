export function Toolbar({
  onUndo, onRedo, canUndo, canRedo,
  onCopy, onPaste, onDelete, hasPaste, hasSelection,
  onAutoArrange, onResetView, onClear,
  showMinimap, onToggleMinimap,
  zoom, nodeCount, edgeCount,
}) {
  const Btn = ({ onClick, disabled, active, children, title }) => (
    <button
      className={`tb-btn${disabled ? " tb-disabled" : ""}${active ? " tb-active" : ""}`}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );

  const Sep = () => <span className="tb-sep" />;

  return (
    <div className="toolbar">
      <div className="tb-group">
        <Btn onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">↩ Undo</Btn>
        <Btn onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Y)">↪ Redo</Btn>
      </div>
      <Sep />
      <div className="tb-group">
        <Btn onClick={onCopy}   disabled={!hasSelection} title="Copy (Ctrl+C)">⎘ Copy</Btn>
        <Btn onClick={onPaste}  disabled={!hasPaste}     title="Paste (Ctrl+V)">⎗ Paste</Btn>
        <Btn onClick={onDelete} disabled={!hasSelection} title="Delete (Del)" >✕ Delete</Btn>
      </div>
      <Sep />
      <div className="tb-group">
        <Btn onClick={onAutoArrange} title="Auto-arrange nodes">⊞ Arrange</Btn>
        <Btn onClick={onResetView}   title="Reset zoom/pan">⊙ Reset View</Btn>
        <Btn onClick={onToggleMinimap} active={showMinimap} title="Toggle minimap">⊡ Minimap</Btn>
      </div>
      <Sep />
      <div className="tb-group">
        <Btn onClick={onClear} title="Clear canvas">⊘ Clear All</Btn>
      </div>
      <div className="tb-right">
        <span className="tb-stat">{nodeCount} nodes</span>
        <span className="tb-stat-sep">·</span>
        <span className="tb-stat">{edgeCount} connections</span>
        <span className="tb-stat-sep">·</span>
        <span className="tb-stat">{Math.round(zoom * 100)}%</span>
      </div>
    </div>
  );
}
