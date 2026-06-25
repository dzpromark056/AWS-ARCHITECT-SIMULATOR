import { useRef, useState, useCallback } from "react";
import { getService } from "../data/awsServices.js";
import { NODE_W, NODE_H } from "../utils/index.js";

export function AwsNode({
  node,
  isSelected,
  isConnecting,
  isConnectSource,
  onMouseDown,
  onClick,
  onStartConnect,
  onDelete,
}) {
  const svc = getService(node.serviceId);
  if (!svc) return null;

  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  // 3-D tilt on hover
  const onMouseMove = useCallback((e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const rx = ((e.clientY - cy) / (rect.height / 2)) * -14;
    const ry = ((e.clientX - cx) / (rect.width  / 2)) *  14;
    setTilt({ rx, ry });
  }, []);

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const glowColor = isSelected    ? "#3b82f6"
                  : isConnectSource ? "#f59e0b"
                  : hovered       ? svc.color
                  : "transparent";

  const borderColor = isSelected     ? "#3b82f6"
                    : isConnectSource ? "#f59e0b"
                    : hovered        ? svc.color + "99"
                    : svc.color + "44";

  return (
    <div
      className="aws-node"
      style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
      onMouseDown={e => { e.stopPropagation(); onMouseDown(e, node.id); }}
      onClick={e   => { e.stopPropagation(); onClick(e, node.id); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); resetTilt(); }}
      onMouseMove={onMouseMove}
    >
      {/* 3-D card */}
      <div
        ref={cardRef}
        className="node-card"
        style={{
          borderColor,
          transform: `perspective(420px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${hovered || isSelected ? "translateZ(10px)" : "translateZ(0)"}`,
          boxShadow: hovered || isSelected || isConnectSource
            ? `0 0 0 1px ${borderColor}, 0 4px 32px ${glowColor}55, 0 0 60px ${glowColor}22`
            : `0 2px 8px #00000055`,
          transition: "transform 0.12s ease, box-shadow 0.2s ease, border-color 0.2s ease",
        }}
      >
        {/* top accent bar */}
        <div className="node-accent" style={{ background: `linear-gradient(90deg, transparent, ${svc.color}cc, transparent)` }} />

        {/* service icon */}
        <div className="node-icon" style={{ color: svc.color, textShadow: `0 0 18px ${svc.color}99` }}>
          {svc.icon}
        </div>

        {/* labels */}
        <div className="node-name">{svc.name}</div>
        <div className="node-desc">{svc.desc}</div>

        {/* hover shimmer overlay */}
        <div className="node-shimmer" style={{ opacity: hovered ? 1 : 0 }} />
      </div>

      {/* Connect handle — right side */}
      <div
        className="connect-handle"
        title="Click to start connection"
        style={{ opacity: hovered || isConnectSource ? 1 : 0 }}
        onMouseDown={e => { e.stopPropagation(); onStartConnect(e, node.id); }}
      >
        <span>+</span>
      </div>

      {/* Delete button — top left */}
      <div
        className="delete-handle"
        title="Delete node"
        style={{ opacity: hovered ? 1 : 0 }}
        onClick={e => { e.stopPropagation(); onDelete(node.id); }}
      >
        ×
      </div>

      {/* Category badge */}
      <div className="node-badge" style={{ background: svc.color + "22", color: svc.color }}>
        {svc.category}
      </div>
    </div>
  );
}
