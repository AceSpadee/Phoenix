import React from "react";
import { CLUSTER_COLORS } from "../lib/colors";

export default function RadarChart({
  values = [25,25,25,25],
  labels = ["Body","Mind","Spirit","Knowledge"],
  colors = [CLUSTER_COLORS.Body, CLUSTER_COLORS.Mind, CLUSTER_COLORS.Spirit, CLUSTER_COLORS.Knowledge],
  ghost = [false,false,false,false],
  infos = [],
  mode = "relative", // 'relative' | 'overall'
  highlight = null,
  showGateRing = true
}) {
  const norm = values.map(v => Math.max(0, Math.min(100, v)) / 100);
  const size = 300, cx = size/2, cy = size/2, radius = size*0.40;
  const N = norm.length;
  const angleAt = (i) => (-Math.PI / 2) + (i * (2*Math.PI / N));
  const pt = (i, r01) => {
    const a = angleAt(i), r = radius * r01;
    return [cx + r*Math.cos(a), cy + r*Math.sin(a)];
  };
  const rings = [0.25, 0.5, 0.75, 1];
  const polygonPoints = norm.map((v,i)=>pt(i,v).join(",")).join(" ");

  const tip = (i) => {
    const name = labels[i];
    const info = infos[i] || { level: 1, xpPct: 0, built: true };
    return (mode === "relative")
      ? `${name}: ${info.xpPct}/100 to Lv ${info.level + 1}`
      : `${name}: Lv ${info.level} • ${info.xpPct}% XP`;
  };

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg">
        <defs>
          <linearGradient id="gbGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ad7ff"/>
            <stop offset="100%" stopColor="#ff79f6"/>
          </linearGradient>
        </defs>

        {/* Grid rings */}
        {rings.map((r, i) => <circle key={i} cx={cx} cy={cy} r={radius*r} className="radar-grid" />)}
        {/* Axes */}
        {labels.map((_, i) => { const [x,y]=pt(i,1); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className="radar-axis" />; })}
        {/* Gate ring */}
        {showGateRing && <circle cx={cx} cy={cy} r={radius} className="gate-ring" stroke="var(--accent)" strokeDasharray="2 4" fill="none" opacity=".65" />}
        {/* Polygon */}
        <polygon points={polygonPoints} className="radar-fill" />
        {/* Vertices + Labels */}
        {norm.map((v,i)=>{const [x,y]=pt(i,v); const glow = labels[i]===highlight; return (
          <circle key={i} cx={x} cy={y} r="3.8" className={`radar-vertex ${glow?'glow':''}`} fill={colors[i]} title={tip(i)} />
        );})}
        {labels.map((label,i)=>{const [x,y]=pt(i,1.12); return (
          <text key={i} x={x} y={y} className="radar-label" style={{ fill: colors[i], opacity: ghost[i]? .45 : .95 }} title={tip(i)}>
            {label}
          </text>
        );})}
      </svg>
    </div>
  );
}
