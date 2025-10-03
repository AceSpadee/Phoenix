import React from "react";

/**
 * DASHBOARD — GUILD BOARD (with Radar/Spider chart in Clusters card)
 * - One column, medium density, no sidebar
 * - Radar chart (SVG, no libs) + list view of clusters
 * - Purely structural/placeholder: wire it to real data later
 */
export default function DashTest4() {
  // Placeholder data (wire these to your real state later)
  const clusters = [
    { key: "Body",      stat: "STR", level: 1, xpPct: 24, color: "#ff6b6b", desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", level: 1, xpPct: 12, color: "#5b6cff", desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", level: 1, xpPct: 6,  color: "#3bd08f", desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", level: 1, xpPct: 0,  color: "#9a7dff", desc: "Skills & wisdom" },
  ];

  const perClusterTargets = [
    { cluster: "Body",      section: "Strength",             hint: "Raise L1 → L2", locked: false },
    { cluster: "Mind",      section: "Focus (Deep Work)",    hint: "Setup pomodoro", locked: true  },
    { cluster: "Spirit",    section: "Breath / Composure",   hint: "Box breathing",  locked: true  },
    { cluster: "Knowledge", section: "Skill / Study Habit",  hint: "15m reading",    locked: true  },
  ];

  const dailyQuests = [
    { tag: "Body",      title: "Push-up Ladder",      note: "2×(max−1), clean form",   xp: "~13 XP", locked: false },
    { tag: "Mind",      title: "Focus Sprint",        note: "10 min single-task",      xp: "~8 XP",  locked: true  },
    { tag: "Spirit",    title: "Respiration Drill",   note: "Box 4-4-4-4 × 5",         xp: "~6 XP",  locked: true  },
    { tag: "Knowledge", title: "Skill Read",          note: "15 min topic primer",     xp: "~7 XP",  locked: true  },
    { tag: "Body",      title: "Mobility Flow",       note: "Hips/shoulders 8 min",    xp: "~9 XP",  locked: false },
  ];

  const achievements = ["Strength L1", "First Session", "Warm-up Mastery"];

  return (
    <div className="container-xxl py-4 gb bg-dark text-light">
      <style>{`
        /* —— Scoped Guild Board styles —— */
        .gb .card-gb { border:1px solid var(--line); border-radius:16px;
          background: linear-gradient(180deg, rgba(17,26,46,.9), rgba(17,26,46,.82));
          box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.03);
        }
        .gb .head { font-weight:600; letter-spacing:.2px }
        .gb .sub { color: var(--muted); font-size:.9rem }
        .gb .pill { border:1px solid var(--line); border-radius:999px; padding:.18rem .6rem; font-size:.8rem; color:var(--text); background:rgba(255,255,255,.03) }
        .gb .chip { border:1px solid var(--line); border-radius:8px; padding:.22rem .5rem; font-size:.8rem; color:var(--muted); background:rgba(255,255,255,.03) }
        .gb .bar { height:12px; border:1px solid var(--line); border-radius:999px; background: rgba(255,255,255,.04); overflow:hidden }
        .gb .bar > div { height:100%; background: linear-gradient(90deg, var(--accent), #a6e6ff); }
        .gb .glass { background: rgba(255,255,255,.03); border:1px solid var(--line); border-radius:12px }
        .gb .lock { opacity:.6; filter: saturate(.6) }
        .gb .board-title { letter-spacing:.4px }
        .gb .divider { height:1px; background: var(--line); opacity:.7 }

        /* —— Radar chart —— */
        .gb .radar-wrap { position: relative; width: 100%; max-width: 320px; margin: 0 auto; }
        .gb .radar-svg { width: 100%; height: auto; display: block; }
        .gb .radar-grid { stroke: var(--line); stroke-dasharray: 3 3; fill: none; opacity: .9; }
        .gb .radar-axis { stroke: var(--line); stroke-dasharray: 2 4; }
        .gb .radar-fill { fill: var(--accent); fill-opacity: .15; stroke: var(--accent); stroke-width: 2; }
        .gb .radar-vertex { fill: var(--accent); stroke: var(--accent); }
        .gb .radar-label { font-size: .8rem; fill: var(--muted); text-anchor: middle; }
      `}</style>

      {/* GUILD BOARD HEADER */}
      <div className="card-gb p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="board-title head">Guild Board</div>
            <div className="sub">Accept quests. Level the four pillars. Become your best self.</div>
          </div>
          <div className="text-end">
            {/* (Rank should live in navbar; shown here as placeholder) */}
            <div className="pill">Rank: Initiate</div>
            <div className="sub mt-1">Adventurer: Your Name</div>
          </div>
        </div>

        {/* Main Quest */}
        <div className="glass p-3 mt-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="pill">MAIN QUEST</span>
              <span className="head">Become Your Best Self</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="sub">Overall Level</span>
              <span className="pill">Lv 1</span>
              <button className="btn btn-sm btn-outline-secondary" disabled>Accept</button>
            </div>
          </div>
          <div className="bar mt-2"><div style={{ width: "18%" }}/></div>
          <div className="d-flex gap-2 mt-2 flex-wrap">
            <span className="chip">Next gate: All clusters to Lv 2</span>
            <span className="chip">Trials: Locked</span>
          </div>
        </div>
      </div>

      {/* CLUSTERS: Radar + List (this is the piece you asked for) */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Clusters</div>
          <div className="sub">Pillars overview with spider chart</div>
        </div>

        <div className="row g-4 align-items-center mt-1">
          {/* Left: Radar/Spider chart */}
          <div className="col-md-5">
            <RadarChart values={clusters.map(c => c.xpPct)} labels={clusters.map(c => c.key)} colors={clusters.map(c => c.color)} />
          </div>

          {/* Right: List view */}
          <div className="col-md-7">
            <div className="row g-3">
              {clusters.map((c) => (
                <div className="col-12" key={c.key}>
                  <div className="glass p-3 h-100">
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span className="pill" style={{ borderColor: "var(--line)" }}>{c.key}</span>
                        <span className="sub">{c.desc}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="sub">{c.stat}</span>
                        <span className="pill">Lv {c.level}</span>
                      </div>
                    </div>
                    <div className="bar mt-2"><div style={{ width: `${c.xpPct}%` }}/></div>
                    <div className="d-flex justify-content-between mt-1">
                      <span className="sub">XP: {c.xpPct}/100</span>
                      <span className="sub">{c.xpPct}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QUEST BOARD — Today (replaces Suggested Targets + Daily Quest Board) */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <div className="head">Quest Board — Today</div>
            <div className="sub">Auto-picked from your weakest clusters</div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-sm btn-outline-secondary" disabled>View all targets</button>
          </div>
        </div>

        <div className="row g-3 mt-2">
          {dailyQuests.map((q, i) => (
            <div className="col-lg-6" key={i}>
              <div className={`glass p-3 ${q.locked ? "lock" : ""}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill">{q.tag}</span>
                    <span className="head">{q.title}</span>
                  </div>
                  <span className="sub">Reward {q.xp}</span>
                </div>

                <div className="sub mt-1">{q.note}</div>

                {/* Why this quest? (pull reason from “suggested targets” logic) */}
                <div className="d-flex gap-2 flex-wrap mt-2">
                  {/* Example hint; swap for your gating copy when wired */}
                  <span className="chip">Why: {q.tag} is lagging</span>
                  <span className="chip">Target: raise to L2</span>
                </div>

                <div className="d-flex align-items-center gap-2 mt-2">
                  <div className="bar flex-grow-1">
                    {/* show some progress if unlocked */}
                    <div style={{ width: q.locked ? "0%" : (q.tag === "Body" ? "40%" : "0%") }} />
                  </div>
                  <button className="btn btn-sm btn-outline-secondary" disabled>
                    {q.locked ? "Locked" : "Accept"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="card-gb p-3 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Recent Achievements</div>
          <div className="sub">Cosmetics unlock later</div>
        </div>
        <div className="d-flex flex-wrap gap-2 mt-2">
          {achievements.map((a, i) => (
            <span className="chip" key={i}>🏅 {a}</span>
          ))}
        </div>
      </div>

      <div className="text-center mt-4 sub">Dashboard wireframe · guild board vibe · placeholders only</div>
    </div>
  );
}

/* --------------------------- */
/* RadarChart (SVG, no libs)   */
/* --------------------------- */
function RadarChart({ values = [25, 25, 25, 25], labels = ["Body","Mind","Spirit","Knowledge"], colors = [] }) {
  // normalize values to [0..1]
  const norm = values.map(v => Math.max(0, Math.min(100, v)) / 100);

  // SVG setup
  const size = 280;        // viewBox square
  const cx = size / 2;     // center x
  const cy = size / 2;     // center y
  const radius = size * 0.37; // max radius
  const N = norm.length;   // number of axes (assumes 4 here but works for N>=3)

  // angle step; start at -90° (top)
  const angleAt = (i) => (-Math.PI / 2) + (i * (2 * Math.PI / N));

  // helpers
  const pt = (i, r01) => {
    const a = angleAt(i);
    const r = radius * r01;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };

  const polygonPoints = norm.map((v, i) => pt(i, v).join(",")).join(" ");

  // grid rings (25/50/75%)
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg">
        {/* grid rings */}
        {rings.map((r, i) => (
          <circle key={i} cx={cx} cy={cy} r={radius * r} className="radar-grid" />
        ))}

        {/* axes */}
        {labels.map((_, i) => {
          const [x, y] = pt(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className="radar-axis" />;
        })}

        {/* polygon */}
        <polygon points={polygonPoints} className="radar-fill" />

        {/* vertices */}
        {norm.map((v, i) => {
          const [x, y] = pt(i, v);
          return <circle key={i} cx={x} cy={y} r="3.5" className="radar-vertex" />;
        })}

        {/* labels (slightly outside the outer ring) */}
        {labels.map((label, i) => {
          const [x, y] = pt(i, 1.08);
          return <text key={i} x={x} y={y} className="radar-label">{label}</text>;
        })}
      </svg>

      {/* optional legend dots for colors (if you pass per-cluster colors) */}
      {colors && colors.length === labels.length && (
        <div className="d-flex justify-content-center gap-3 mt-2">
          {labels.map((lab, i) => (
            <div key={lab} className="d-flex align-items-center gap-1 sub">
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:'50%', background: colors[i] }} />
              <span>{lab}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
