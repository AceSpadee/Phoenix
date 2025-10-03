// GatesTrials.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/**
 * Gates & Trials — Skyrim-like Skill Tree
 * - View modes: "Path" (default, flowing S-curve) and "Constellation"
 * - Four clusters: Body, Mind, Spirit, Knowledge
 * - Gates row (I–V) at the top; sections along the curve
 * - Pan/Zoom; click a star for details; progress rings
 * - Lock rules: Specialized @ cluster min ≥ 3, Capstone @ cluster min ≥ 5
 */

// ---------- Palette & helpers ----------
const CLUSTER_COLORS = {
  Body: "#00E5FF",
  Mind: "#7C4DFF",
  Spirit: "#FF6EA8",
  Knowledge: "#40C4FF",
};
const rgba = (hex, a) => {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.split("").map(x => x + x).join("") : c, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${a})`;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

// ---------- Section lists ----------
const BODY_SECTIONS = [
  "Strength","Endurance","Agility","Flexibility & Mobility","Balance & Stability",
  "Performance","Health & Vitality","Specialized Skills","Integrated Mastery / Capstone"
];
const MIND_SECTIONS = [
  "Focus","Memory","Cognition","Creativity","Emotional Regulation",
  "Problem-Solving","Learning Systems","Specialized Skills","Integrated Mastery / Capstone"
];
const SPIRIT_SECTIONS = [
  "Breathwork & Energy","Meditation & Presence","Emotional Awareness","Resilience & Grit",
  "Values & Purpose","Compassion & Connection","Rituals & Discipline",
  "Specialized Skills","Integrated Mastery / Capstone"
];
const KNOWLEDGE_SECTIONS = [
  "Information Literacy","Research Methods","Analytical Reasoning","Knowledge Organization",
  "Communication & Writing","Data Fluency","Domain Fundamentals",
  "Specialized Skills","Integrated Mastery / Capstone"
];

// ---------- Locks & Gates ----------
const LOCKS = {
  "Specialized Skills": { clusterMinRequired: 3 },
  "Integrated Mastery / Capstone": { clusterMinRequired: 5 },
};
const isLocked = (name, foundationMin) => {
  const rule = LOCKS[name];
  if (!rule) return { locked: false, need: 0 };
  return { locked: foundationMin < rule.clusterMinRequired, need: rule.clusterMinRequired };
};

const GATES = [
  { id: "Gate I", need: 2 },
  { id: "Gate II", need: 3 },
  { id: "Gate III", need: 4 },
  { id: "Gate IV", need: 5 },
  { id: "Gate V", need: 6 },
];

// ---------- Component ----------
export default function GatesTrialsTest2() {
  const [theme] = useState("theme-aurora"); // "theme-cyberpunk" also looks great
  const [cluster, setCluster] = useState("Body");
  const [viewMode, setViewMode] = useState("Path"); // "Path" | "Constellation"
  const user = { name: "Your Name", rank: "Initiate", level: 1 };

  // Seed sections (light randomness so the UI feels alive)
  const seedSections = (names) =>
    names.map(n => ({
      name: n,
      level: n === "Integrated Mastery / Capstone" ? 1 : randInt(1, 3),
      xp: n === "Integrated Mastery / Capstone" ? randInt(0, 6) : randInt(8, 70),
    }));

  const [bodySecs] = useState(() => seedSections(BODY_SECTIONS));
  const [mindSecs] = useState(() => seedSections(MIND_SECTIONS));
  const [spiritSecs] = useState(() => seedSections(SPIRIT_SECTIONS));
  const [knowlSecs] = useState(() => seedSections(KNOWLEDGE_SECTIONS));

  const sections = { Body: bodySecs, Mind: mindSecs, Spirit: spiritSecs, Knowledge: knowlSecs }[cluster];
  const color = CLUSTER_COLORS[cluster];

  // Foundation & unlocked
  const foundation = useMemo(() => sections.filter(s => !LOCKS[s.name]), [sections]);
  const foundationMin = useMemo(() => Math.min(...foundation.map(s => s.level)), [foundation]);
  const unlockedSections = useMemo(
    () => sections.filter(s => !isLocked(s.name, foundationMin).locked),
    [sections, foundationMin]
  );

  // Cluster stats
  const clusterMin = useMemo(() => Math.min(...unlockedSections.map(s => s.level)), [unlockedSections]);
  const clusterAvgXP = useMemo(
    () => Math.round(unlockedSections.reduce((a, s) => a + s.xp, 0) / unlockedSections.length),
    [unlockedSections]
  );
  const nextGate = useMemo(() => GATES.find(g => clusterMin < g.need), [clusterMin]);
  const blockers = useMemo(
    () => unlockedSections.filter(s => s.level === clusterMin).sort((a, b) => a.xp - b.xp),
    [unlockedSections, clusterMin]
  );

  // Summary sentence
  const gateSummary = useMemo(() => {
    if (!nextGate) return "All gates cleared.";
    const need = nextGate.need;
    const names = blockers.map(b => b.name);
    if (!names.length) return `Next Gate (${nextGate.id}) → Raise any unlocked section to Lv ${need}`;
    const shown = names.slice(0, 2).join(" & ");
    const tail = names.length > 2 ? ` +${names.length - 2} more` : "";
    return `Next Gate (${nextGate.id}) → Raise ${shown}${tail} to Lv ${need}`;
  }, [nextGate, blockers]);

  // ---------- Layouts ----------
  const CANVAS = { W: 1600, H: 820 };
  const cx = CANVAS.W / 2, cy = CANVAS.H / 2 + 30;

  // PATH VIEW: flowing S-curve left→right (Skyrim-leaning but cleaner)
  const pathLayout = useMemo(() => {
    const marginX = 140;
    const usableW = CANVAS.W - marginX * 2;
    const baseY = cy + 20;
    const amp = 150;            // curve amplitude
    const wobble = 18;          // micro jitter

    // 9 section nodes distributed across 0..1
    const secNodes = sections.map((s, i) => {
      const t = sections.length === 1 ? 0.5 : i / (sections.length - 1);
      const x = marginX + t * usableW;
      const y = baseY + Math.sin((t * Math.PI * 2) - Math.PI / 2) * amp + Math.sin(t * Math.PI * 6) * 10;
      const lock = isLocked(s.name, foundationMin);
      return {
        id: s.name, label: s.name, type: "section",
        x, y: y + (Math.sin(i) * wobble) * 0.4,
        level: s.level, xp: s.xp,
        locked: lock.locked, lockNeed: lock.need,
      };
    });

    // Gates row across the top
    const gx0 = marginX, gx1 = CANVAS.W - marginX, gy = cy - 280;
    const gateNodes = GATES.map((g, i) => {
      const t = i / (GATES.length - 1);
      return {
        id: g.id, label: g.id, type: "gate",
        x: gx0 + (gx1 - gx0) * t,
        y: gy,
        need: g.need, met: clusterMin >= g.need
      };
    });

    // Links: smooth Q-curves between consecutive sections
    const links = [];
    for (let i = 0; i < secNodes.length - 1; i++) {
      const a = secNodes[i], b = secNodes[i + 1];
      const ctrlY = (i % 2 === 0)
        ? Math.min(a.y, b.y) - 60
        : Math.max(a.y, b.y) + 60;
      links.push({ kind: "path", a: a.id, b: b.id, qa: { x: (a.x + b.x) / 2, y: ctrlY } });
    }
    // Gate chain (straight line top)
    for (let i = 0; i < gateNodes.length - 1; i++) {
      links.push({ kind: "gate", a: gateNodes[i].id, b: gateNodes[i + 1].id });
    }
    // From each section, faint tether to the nearest gate horizontally
    secNodes.forEach(n => {
      const nearest = gateNodes.reduce((best, g) => {
        const d = Math.abs(n.x - g.x);
        return !best || d < best.d ? { id: g.id, d } : best;
      }, null);
      links.push({ kind: "tether", a: n.id, b: nearest.id });
    });

    const nodeMap = Object.fromEntries([...secNodes, ...gateNodes].map(n => [n.id, n]));
    return { ...CANVAS, nodes: [...secNodes, ...gateNodes], secNodes, gateNodes, links, nodeMap };
  }, [sections, foundationMin, clusterMin]);

  // CONSTELLATION VIEW (kept from earlier, tidied)
  const constellationLayout = useMemo(() => {
    const angStart = (-60 * Math.PI) / 180;
    const angEnd = (240 * Math.PI) / 180;
    const R = 260;

    const secNodes = sections.map((s, i) => {
      const t = sections.length === 1 ? 0.5 : i / (sections.length - 1);
      const ang = angStart + t * (angEnd - angStart);
      const r = R + (Math.sin(t * Math.PI * 2) * 22);
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang);
      const lock = isLocked(s.name, foundationMin);
      return {
        id: s.name, label: s.name, type: "section", x, y,
        level: s.level, xp: s.xp, locked: lock.locked, lockNeed: lock.need
      };
    });

    const gx0 = cx - 420, gx1 = cx + 420, gy = cy - 290;
    const gateNodes = GATES.map((g, i) => {
      const t = i / (GATES.length - 1);
      return { id: g.id, label: g.id, type: "gate", x: gx0 + (gx1 - gx0) * t, y: gy, need: g.need, met: clusterMin >= g.need };
    });

    const links = [];
    for (let i = 0; i < secNodes.length - 1; i++) links.push({ a: secNodes[i].id, b: secNodes[i + 1].id, kind: "ring" });
    if (secNodes.length >= 6) {
      links.push({ a: secNodes[0].id, b: secNodes[3].id, kind: "cross" });
      links.push({ a: secNodes[2].id, b: secNodes[5].id, kind: "cross" });
      links.push({ a: secNodes[4].id, b: secNodes[7].id, kind: "cross" });
    }
    for (let i = 0; i < gateNodes.length - 1; i++) links.push({ a: gateNodes[i].id, b: gateNodes[i + 1].id, kind: "gate" });
    secNodes.forEach(n => {
      const nearest = gateNodes.reduce((best, g) => {
        const d = Math.hypot(n.x - g.x, n.y - g.y);
        return !best || d < best.d ? { id: g.id, d } : best;
      }, null);
      links.push({ a: n.id, b: nearest.id, kind: "fan" });
    });

    const nodeMap = Object.fromEntries([...secNodes, ...gateNodes].map(n => [n.id, n]));
    return { ...CANVAS, nodes: [...secNodes, ...gateNodes], secNodes, gateNodes, links, nodeMap };
  }, [sections, foundationMin, clusterMin]);

  const layout = viewMode === "Path" ? pathLayout : constellationLayout;

  // ---------- Pan & Zoom ----------
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(null);
  const onMouseDown = (e) => { dragging.current = { x: e.clientX, y: e.clientY, pan0: { ...pan } }; };
  const onMouseMove = (e) => {
    if (!dragging.current) return;
    const dx = e.clientX - dragging.current.x;
    const dy = e.clientY - dragging.current.y;
    setPan({ x: dragging.current.pan0.x + dx, y: dragging.current.pan0.y + dy });
  };
  const onMouseUp = () => { dragging.current = null; };
  const zoomIn = () => setZoom(z => clamp(z + 0.15, 0.5, 2.2));
  const zoomOut = () => setZoom(z => clamp(z - 0.15, 0.5, 2.2));
  const zoomReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // ---------- Selection & feedback ----------
  const [selId, setSelId] = useState(null);
  const selNode = selId ? layout.nodeMap[selId] : null;
  const reqLine = useMemo(() => {
    if (!selNode) return "";
    if (selNode.type === "gate") {
      return `Requires cluster min Lv ${selNode.need}. Current min: Lv ${clusterMin}.`;
    } else {
      const { locked, lockNeed } = isLocked(selNode.label, foundationMin);
      return locked
        ? `🔒 Unlock when cluster min reaches Lv ${lockNeed}. Current foundation min: Lv ${foundationMin}.`
        : `Lv ${selNode.level} • ${selNode.xp}/100 XP`;
    }
  }, [selNode, clusterMin, foundationMin]);

  const [toast, setToast] = useState(null);
  const showToast = (t) => { setToast(t); setTimeout(() => setToast(null), 1600); };
  const attemptGate = () => {
    if (!nextGate) { showToast("All gates already cleared."); return; }
    if (clusterMin >= nextGate.need) showToast(`✅ ${nextGate.id} attempt: READY`);
    else showToast(`❌ ${nextGate.id} locked. Need cluster min Lv ${nextGate.need}.`);
  };

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAV */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="d-grid place-items-center border rounded-3" style={{ borderColor: "var(--line)", width: 36, height: 36, fontSize: 12 }}>A</div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>
              <div className="d-none d-md-flex align-items-center gap-2"></div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-dark">{`Lv ${user.level}`}</span>
                <span className="badge text-bg-dark">{`Rank: ${user.rank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${user.name}`}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* PAGE */}
        <div className="container-xxl py-4 gt">
          <style>{`
            .gt .card{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(17,26,46,.9),rgba(17,26,46,.82));box-shadow:0 10px 30px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.03)}
            .gt .hero{border:1px solid var(--line);border-radius:16px;
              background:
                radial-gradient(1200px 700px at 20% 0%, rgba(255,255,255,.06), transparent 60%),
                radial-gradient(900px 600px at 80% 30%, rgba(255,255,255,.05), transparent 60%),
                linear-gradient(180deg, rgba(10,15,26,.92), rgba(10,15,26,.82));
            }
            .gt .head{font-weight:600;letter-spacing:.2px}
            .gt .sub{color:var(--muted);font-size:.92rem}
            .gt .chip{border:1px solid var(--line);border-radius:10px;padding:.24rem .6rem;font-size:.82rem;color:var(--muted);background:rgba(255,255,255,.03)}
            .gt .btn-ghost{background:rgba(255,255,255,.03);border:1px solid var(--line)}
            .gt .canvas-wrap{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:
              radial-gradient(1400px 900px at 50% 30%, rgba(255,255,255,.06), transparent 55%),
              repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.04) 0 1px, transparent 1px 3px),
              linear-gradient(180deg, rgba(7,10,18,.9), rgba(7,10,18,.75));
            }
            .gt .controls{position:absolute;right:16px;top:16px;display:flex;gap:8px;z-index:5}
            .gt .legend{border:1px solid var(--line);border-radius:10px;padding:.4rem .6rem;background:rgba(255,255,255,.03)}
            .gt .side{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03)}
            .gt .toast{position:fixed;right:16px;bottom:16px;background:rgba(0,0,0,.7);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:.6rem .8rem;z-index:50}

            /* Links */
            .gt .link{stroke-linecap:round;opacity:.88;filter:url(#glow)}
            .gt .link.path{stroke:${rgba("#ffffff", .22)};stroke-width:3}
            .gt .link.gate{stroke:${rgba("#ffffff", .22)};stroke-width:1.6}
            .gt .link.tether{stroke:${rgba("#ffffff", .12)};stroke-width:1}

            /* Constellation links */
            .gt .link.ring{stroke:rgba(255,255,255,.14);stroke-width:1.4}
            .gt .link.cross{stroke:rgba(255,255,255,.10);stroke-dasharray:4 6;stroke-width:1.2}
            .gt .link.fan{stroke:rgba(255,255,255,.12);stroke-width:1.2}

            /* Stars */
            .gt .star{cursor:pointer;transform:translate(-8px,-8px)}
            .gt .star .core{r:3.8;fill:#fff}
            .gt .star .halo{r:12;fill:currentColor;opacity:.28;filter:url(#softGlow)}
            .gt .star.locked .core{fill:#8b8e99}
            .gt .star.locked .halo{opacity:.14}
            .gt .star.gate .core{r:4.2}
            .gt .star.gate .ring{fill:none;stroke:#fff;stroke-width:1.1;opacity:.5}

            .gt .label{font-size:10.5px;fill:var(--muted);user-select:none}
            .gt .label.on{fill:#dbe5ff}
          `}</style>

          {/* HERO HEADER */}
          <div className="hero p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex align-items-center gap-3">
                <div className="d-grid place-items-center rounded-3" style={{
                  width: 40, height: 40, border: `1px solid ${rgba(color,.5)}`, color, background: rgba(color,.1)
                }}>★</div>
                <div>
                  <div className="head">Gates & Trials — {cluster}</div>
                  <div className="sub">{gateSummary}</div>
                </div>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                {["Body","Mind","Spirit","Knowledge"].map(k => (
                  <button
                    key={k}
                    className={`btn btn-sm ${cluster===k ? "btn-success" : "btn-outline-secondary"}`}
                    onClick={() => { setCluster(k); setSelId(null); setViewMode("Path"); zoomReset(); }}
                  >
                    {k}
                  </button>
                ))}
                <span className="chip">Cluster min: Lv {clusterMin}</span>
                <span className="chip">Avg XP: {clusterAvgXP}/100</span>
                <div className="vr mx-1" />
                <div className="btn-group btn-group-sm">
                  <button className={`btn ${viewMode==="Path"?"btn-success":"btn-outline-secondary"}`} onClick={()=>setViewMode("Path")}>Path</button>
                  <button className={`btn ${viewMode==="Constellation"?"btn-success":"btn-outline-secondary"}`} onClick={()=>setViewMode("Constellation")}>Constellation</button>
                </div>
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={attemptGate}>
                  {nextGate ? `Attempt ${nextGate.id}` : "All Gates Cleared"}
                </button>
              </div>
            </div>
          </div>

          {/* CANVAS + PANEL */}
          <div className="row g-3 mt-3">
            <div className="col-lg-9">
              <div
                className="canvas-wrap"
                style={{ height: 620, position: "relative" }}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
              >
                {/* Zoom controls */}
                <div className="controls">
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={zoomOut}>−</button>
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={zoomIn}>+</button>
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={zoomReset}>Reset</button>
                </div>

                <svg width="100%" height="100%" viewBox={`0 0 ${layout.W} ${layout.H}`} style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: "center"
                }}>
                  <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="1.8" result="b" />
                      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
                      <feGaussianBlur stdDeviation="8" result="b" />
                      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    {/* Gradient stroke for the main path accent */}
                    <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={rgba(color, .35)} />
                      <stop offset="50%" stopColor={rgba("#ffffff", .25)} />
                      <stop offset="100%" stopColor={rgba(color, .35)} />
                    </linearGradient>
                  </defs>

                  {/* Links */}
                  {layout.links.map((L, idx) => {
                    const a = layout.nodeMap[L.a], b = layout.nodeMap[L.b];
                    if (!a || !b) return null;

                    // Path view uses Q-curves for "path" kind
                    if (viewMode === "Path" && L.kind === "path") {
                      const q = L.qa;
                      return (
                        <path
                          key={idx}
                          d={`M ${a.x} ${a.y} Q ${q.x} ${q.y} ${b.x} ${b.y}`}
                          className="link path"
                          stroke="url(#pathGrad)"
                          fill="none"
                        />
                      );
                    }
                    // Other links (gate chain / tethers / constellation kinds)
                    return (
                      <line
                        key={idx}
                        x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                        className={`link ${L.kind}`}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {layout.nodes.map(n => {
                    const isGate = n.type === "gate";
                    const active = selId === n.id;
                    const locked = n.locked;
                    const c = isGate ? "#FFF" : (locked ? "#A0A7B6" : color);
                    const labelY = isGate ? n.y - 18 : n.y + 18;
                    const labelClass = `label ${active ? "on" : ""}`;

                    // progress ring
                    const ringR = isGate ? 11 : 10.5;
                    const circumference = 2 * Math.PI * ringR;
                    const pct = isGate ? 100 : n.xp;
                    const dash = isGate ? circumference : (circumference * pct) / 100;

                    return (
                      <g key={n.id} onClick={() => setSelId(n.id)} style={{ cursor: "pointer" }}>
                        <circle cx={n.x} cy={n.y} r={ringR}
                                stroke={isGate ? "rgba(255,255,255,.45)" : rgba(color, .55)}
                                strokeWidth={1.8}
                                fill="none"
                                strokeDasharray={`${dash} ${circumference - dash}`}
                                transform={`rotate(-90 ${n.x} ${n.y})`}
                        />
                        <g className={`star ${isGate ? "gate" : ""} ${locked ? "locked" : ""}`} style={{ color: c }}>
                          <circle className="halo" cx={n.x} cy={n.y} />
                          <circle className="core" cx={n.x} cy={n.y} />
                          {isGate && <circle className="ring" cx={n.x} cy={n.y} r={7.5} />}
                        </g>
                        <text x={n.x} y={labelY} textAnchor="middle" className={labelClass}>{n.label}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Legend */}
              <div className="d-flex gap-2 mt-2 flex-wrap">
                <span className="legend"><span style={{ color, fontWeight: 600 }}>●</span> Unlocked section</span>
                <span className="legend"><span style={{ color: "#A0A7B6", fontWeight: 600 }}>●</span> Locked (needs cluster min)</span>
                <span className="legend"><span style={{ color: "#fff", fontWeight: 600 }}>★</span> Gate (I–V)</span>
                <span className="legend">Drag to pan · Use +/− to zoom</span>
                <span className="legend">View: {viewMode}</span>
              </div>
            </div>

            {/* SIDE PANEL */}
            <div className="col-lg-3">
              <div className="side p-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="head">{cluster} — Trials</div>
                    <div className="sub">Progress ring shows section XP</div>
                  </div>
                </div>
                <hr className="text-secondary" />
                <div className="d-grid gap-2">
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="sub">Cluster min (unlocked)</span>
                    <span className="chip">Lv {clusterMin}</span>
                  </div>
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="sub">Average XP (unlocked)</span>
                    <span className="chip">{clusterAvgXP}/100</span>
                  </div>
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="sub">Blockers</span>
                    <span className="chip">{blockers.length}</span>
                  </div>
                  <div className="d-grid gap-1">
                    {blockers.slice(0, 3).map(b => (
                      <div key={b.name} className="d-flex align-items-center justify-content-between" style={{ fontSize: ".92rem" }}>
                        <span className="text-secondary">{b.name}</span>
                        <span className="chip">Lv {b.level} • {b.xp}/100</span>
                      </div>
                    ))}
                    {blockers.length === 0 && <div className="sub">No blockers — any section can advance the gate.</div>}
                  </div>
                </div>

                <hr className="text-secondary" />
                <div className="d-grid gap-1">
                  <div className="head" style={{ color }}>{selNode ? selNode.label : "Select a star…"}</div>
                  <div className="sub">{reqLine}</div>
                  {selNode?.type === "gate" && (
                    <button className="btn btn-sm btn-outline-secondary btn-ghost mt-2" onClick={attemptGate}>
                      Attempt {selNode.label}
                    </button>
                  )}
                </div>

                <hr className="text-secondary" />
                <div className="d-grid gap-2">
                  {[
                    { name: "Specialized Skills", need: 3 },
                    { name: "Integrated Mastery / Capstone", need: 5 },
                  ].map(({ name, need }) => {
                    const pct = clamp(Math.round((foundationMin / need) * 100), 0, 100);
                    const unlocked = foundationMin >= need;
                    return (
                      <div key={name}>
                        <div className="d-flex align-items-center justify-content-between">
                          <span className="sub">{name}</span>
                          <span className="chip">{unlocked ? "Unlocked" : `🔒 Lv ${need}`}</span>
                        </div>
                        <div className="progress" role="progressbar" aria-label={name} style={{ height: 8 }}>
                          <div className="progress-bar" style={{ width: `${pct}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button className="btn btn-success w-100 mt-3" onClick={attemptGate}>
                  {nextGate ? `Attempt ${nextGate.id}` : "All Gates Cleared"}
                </button>
              </div>
            </div>
          </div>

          {toast && <div className="toast">{toast}</div>}
        </div>
      </div>
    </div>
  );
}
