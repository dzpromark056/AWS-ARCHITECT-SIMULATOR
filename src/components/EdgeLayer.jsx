import { useState, useEffect, useRef } from "react";
import { edgePath, edgeMidpoint, VALIDITY_COLOR, VALIDITY_GLOW, nodeCenter } from "../utils/index.js";

// Animated travelling dot along a path
function TravelDot({ pathId, color, duration, delay }) {
  return (
    <circle r="3.5" fill={color} opacity="0.9" filter={`url(#glow-${color.replace("#","")})`}>
      <animateMotion dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" rotate="auto">
        <mpath href={`#${pathId}`} />
      </animateMotion>
      <animate attributeName="opacity" values="0;1;1;0" dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <animate attributeName="r" values="2;4;2" dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
    </circle>
  );
}

// Ripple burst effect — fires once on mount
function RippleBurst({ x, y, color }) {
  return (
    <g>
      {[0, 0.15, 0.3].map((delay, i) => (
        <circle key={i} cx={x} cy={y} r="6" fill="none" stroke={color} strokeWidth="1.5" opacity="0">
          <animate attributeName="r"       values="6;40"    dur="0.8s" begin={`${delay}s`} fill="freeze" />
          <animate attributeName="opacity" values="0.8;0"   dur="0.8s" begin={`${delay}s`} fill="freeze" />
        </circle>
      ))}
    </g>
  );
}

// One edge
function Edge({ edge, srcNode, tgtNode, onDelete, onHover }) {
  const [hovered, setHovered] = useState(false);
  const [born, setBorn]       = useState(false);
  const pathId = `path-${edge.id}`;
  const col    = VALIDITY_COLOR[edge.validity];
  const glow   = VALIDITY_GLOW[edge.validity];
  const d      = edgePath(srcNode, tgtNode);
  const mid    = edgeMidpoint(srcNode, tgtNode);
  const sc     = nodeCenter(srcNode);
  const tc     = nodeCenter(tgtNode);

  useEffect(() => { const t = setTimeout(() => setBorn(true), 50); return () => clearTimeout(t); }, []);

  const dotCount = edge.validity === "valid" ? 3 : edge.validity === "invalid" ? 1 : 2;
  const baseDur  = edge.validity === "valid" ? 2.2 : 3.5;

  return (
    <g
      onMouseEnter={() => { setHovered(true);  onHover(edge.id); }}
      onMouseLeave={() => { setHovered(false); onHover(null);   }}
      onClick={() => onDelete(edge.id)}
      style={{ cursor: "pointer" }}
    >
      {/* Invisible fat hit-zone */}
      <path d={d} fill="none" stroke="transparent" strokeWidth={18} />

      {/* Glow halo */}
      {hovered && (
        <path d={d} fill="none" stroke={col} strokeWidth={10} opacity={0.15}
          style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
      )}

      {/* Main path (drawn from start via stroke-dasharray animation) */}
      <path
        id={pathId}
        d={d}
        fill="none"
        stroke={col}
        strokeWidth={hovered ? 2.5 : 1.8}
        strokeDasharray={edge.validity === "invalid" ? "7 5" : undefined}
        opacity={born ? (hovered ? 1 : 0.75) : 0}
        style={{
          filter: hovered ? `drop-shadow(0 0 6px ${col})` : undefined,
          transition: "opacity 0.4s ease, stroke-width 0.15s",
        }}
        markerEnd={`url(#arrow-${edge.validity})`}
      />

      {/* Ripple on birth */}
      {born && <RippleBurst x={sc.x} y={sc.y} color={col} />}

      {/* Travelling dots */}
      {born && Array.from({ length: dotCount }, (_, i) => (
        <TravelDot
          key={i}
          pathId={pathId}
          color={col}
          duration={baseDur}
          delay={i * (baseDur / dotCount)}
        />
      ))}

      {/* Midpoint badge */}
      {hovered && (
        <g>
          <rect x={mid.x - 44} y={mid.y - 13} width={88} height={22} rx={5}
            fill="#0d1526" stroke={col} strokeWidth={0.8} opacity={0.95} />
          <text x={mid.x} y={mid.y + 4} textAnchor="middle"
            style={{ fill: col, fontSize: 9, fontFamily: "'IBM Plex Mono', monospace", pointerEvents: "none" }}>
            click to remove
          </text>
        </g>
      )}
    </g>
  );
}

export function EdgeLayer({ edges, nodes, onDeleteEdge }) {
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
  const glowColors = [...new Set(edges.map(e => VALIDITY_COLOR[e.validity]))];

  return (
    <svg
      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}
    >
      <defs>
        {/* Arrow markers */}
        {["valid","invalid","unknown"].map(v => {
          const col = VALIDITY_COLOR[v];
          return (
            <marker key={v} id={`arrow-${v}`} markerWidth={10} markerHeight={10} refX={8} refY={5} orient="auto">
              <path d="M1 1 L8 5 L1 9" fill="none" stroke={col} strokeWidth={1.5} strokeLinecap="round" />
            </marker>
          );
        })}
        {/* Glow filters per color */}
        {glowColors.map(col => {
          const id = col.replace("#","");
          return (
            <filter key={id} id={`glow-${id}`} x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          );
        })}
      </defs>

      <g style={{ pointerEvents: "all" }}>
        {edges.map(edge => {
          const src = nodeMap[edge.source];
          const tgt = nodeMap[edge.target];
          if (!src || !tgt) return null;
          return (
            <Edge
              key={edge.id}
              edge={edge}
              srcNode={src}
              tgtNode={tgt}
              onDelete={onDeleteEdge}
              onHover={setHoveredEdge}
            />
          );
        })}
      </g>
    </svg>
  );
}
