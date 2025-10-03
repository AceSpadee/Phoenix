import React, { useMemo, useState } from "react";

/**
 * DASHBOARD — GUILD BOARD (single file)
 * - Main Quest (sticky) with CTAs
 * - Clusters: Radar (2 scales) + list (Level + XP)
 * - Quest Board — Today (4 items, actions + spins, “why this?” hints)
 * - Achievements bottom (scrollable)
 * - One column, mystical-cyberpunk (aurora + magenta hint), no external libs
 * - Local state only (wire to app later)
 */
export default function DashTest5() {
  // ------- placeholder player meta -------
  const playerName = "Your Name";
  const playerRank = "Initiate"; // (move to navbar later)

  // ------- clusters data (Body built; others “coming soon”) -------
  const clusters = [
    { key: "Body",      stat: "STR", built: true,  level: 1, xpPct: 24, color: "#6ad7ff", desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", built: false, level: 1, xpPct:  0, color: "#ff79f6", desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", built: false, level: 1, xpPct:  0, color: "#9a7dff", desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", built: false, level: 1, xpPct:  0, color: "#ffd180", desc: "Skills & wisdom" },
  ];

  // ------- radar scale mode -------
  const [radarMode, setRadarMode] = useState("relative"); // "relative" | "overall"
  const radarValues = useMemo(() => {
    if (radarMode === "relative") return clusters.map(c => c.xpPct); // 0..100 within current level
    // overall (placeholder normalization using level*100 + xp); normalized to 0..100
    const scores = clusters.map(c => c.level * 100 + c.xpPct);
    const max = Math.max(1, ...scores);
    return scores.map(s => Math.round((s / max) * 100));
  }, [radarMode, clusters]);

  // ------- quest board (4 items; one per cluster if possible) -------
  const seedQuests = [
    { id: "q1", tag: "Body",      title: "Push-up Ladder",    note: "2×(max−1), clean form",     xp: "~13 XP", reason: "Body is lagging; raise to L2", locked: false },
    { id: "q2", tag: "Mind",      title: "Focus Sprint",      note: "Single-task 10 min",        xp: "~8 XP",  reason: "Mind not yet active (coming soon)", locked: true  },
    { id: "q3", tag: "Spirit",    title: "Respiration Drill", note: "Box 4-4-4-4 × 5",           xp: "~6 XP",  reason: "Spirit not yet active (coming soon)", locked: true  },
    { id: "q4", tag: "Knowledge", title: "Study Primer",      note: "15 min topic reading",      xp: "~7 XP",  reason: "Knowledge not yet active (coming soon)", locked: true  },
  ];
  const [quests, setQuests] = useState(seedQuests);
  const [spinsLeft, setSpinsLeft] = useState(2); // reroll budget (1–2)

  function togglePin(id) {
    setQuests(qs => qs.map(q => q.id === id ? ({ ...q, pinned: !q.pinned }) : q));
  }
  function acceptQuest(id) {
    setQuests(qs => qs.map(q => q.id === id ? ({ ...q, accepted: true }) : q));
    // (future: open checklist modal + navigate to Challenges)
  }
  function rerollOne(id) {
    if (spinsLeft <= 0) return;
    setSpinsLeft(n => n - 1);
    setQuests(qs => qs.map(q => q.id === id
      ? ({ ...q, title: q.title + " (rerolled)", note: "Placeholder reroll result", locked: q.locked })
      : q
    ));
  }
  function rerollAll() {
    if (spinsLeft <= 0) return;
    setSpinsLeft(n => n - 1);
    setQuests(qs => qs.map(q => ({ ...q, title: q.title + " (rerolled)", note: "Placeholder reroll result" })));
  }

  const achievements = ["Strength L1", "First Session", "Warm-up Mastery", "Consistency Day 1", "Mobility Start"];

  return (
    <div className="container-xxl py-4 gb bg-dark text-light">
      <style>{`
        /* —— Scoped page styles (aurora base + magenta hint) —— */
        .gb .card-gb { border:1px solid var(--line); border-radius:16px;
          background: linear-gradient(180deg, rgba(17,26,46,.9), rgba(17,26,46,.82));
          box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.03);
        }
        .gb .head { font-weight:600; letter-spacing:.2px }
        .gb .sub { color: var(--muted); font-size:.9rem }
        .gb .pill { border:1px solid var(--line); border-radius:999px; padding:.18rem .6rem; font-size:.8rem; color:var(--text); background:rgba(255,255,255,.03) }
        .gb .chip { border:1px solid var(--line); border-radius:8px; padding:.22rem .5rem; font-size:.8rem; color:var(--muted); background:rgba(255,255,255,.03) }
        .gb .bar { height:12px; border:1px solid var(--line); border-radius:999px; background: rgba(255,255,255,.04); overflow:hidden }
        .gb .bar > div { height:100%; background: linear-gradient(90deg, var(--accent), #ff8df9); } /* magenta hint */
        .gb .glass { background: rgba(255,255,255,.03); border:1px solid var(--line); border-radius:12px }
        .gb .lock { opacity:.65; filter: saturate(.7) }
        .gb .board-title { letter-spacing:.3px }
        .gb .sticky-quest { position: sticky; top: 88px; z-index: 2; }
        .gb .divider { height:1px; background: var(--line); opacity:.7 }
        .gb .btn-ghost { border-color: var(--line); }
        .gb .btn-ghost:hover { background: rgba(255,121,246,.12) } /* magenta hover */

        /* —— Radar chart —— */
        .gb .radar-wrap { position: relative; width: 100%; max-width: 340px; margin: 0 auto; }
        .gb .radar-svg { width: 100%; height: auto; display: block; }
        .gb .radar-grid { stroke: var(--line); stroke-dasharray: 3 3; fill: none; opacity: .9; }
        .gb .radar-axis { stroke: var(--line); stroke-dasharray: 2 4; }
        .gb .radar-fill { fill: url(#gbGradient); fill-opacity: .22; stroke: #ff79f6; stroke-width: 2; } /* magenta hint */
        .gb .radar-vertex { fill: #ff79f6; stroke: #ff79f6; }
        .gb .radar-label { font-size: .8rem; fill: var(--muted); text-anchor: middle; }
        .gb .ghost-label { opacity:.6 }

        /* Achievements scroller */
        .gb .ach-line { display:flex; gap:.5rem; overflow:auto; padding-bottom:.25rem; }
      `}</style>

      {/* GUILD BOARD HEADER */}
      <div className="card-gb p-4 sticky-quest">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="board-title head">Guild Board</div>
            <div className="sub">Prove your worth. Strengthen Body, Mind, Spirit, Knowledge.</div>
          </div>
          <div className="text-end">
            <div className="pill">Rank: {playerRank}</div>
            <div className="sub mt-1">Adventurer: {playerName}</div>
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
              <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled>Accept / Continue</button>
              <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled>View Gate Requirements</button>
            </div>
          </div>
          <div className="bar mt-2"><div style={{ width: "18%" }}/></div>
          <div className="d-flex gap-2 mt-2 flex-wrap">
            <span className="chip">Next gate: All clusters L2</span>
            <span className="chip">Difficulties: see Challenges</span>
            <span className="chip">Reset: 12:00 AM local</span>
          </div>
        </div>
      </div>

      {/* CLUSTERS: Radar + List */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="head">Clusters</div>
          <div className="d-flex align-items-center gap-2 sub">
            Scale:
            <div className="btn-group btn-group-sm" role="group" aria-label="radar scale">
              <button className={`btn btn-outline-secondary btn-ghost ${radarMode==='relative'?'active':''}`} onClick={()=>setRadarMode('relative')}>Next Level</button>
              <button className={`btn btn-outline-secondary btn-ghost ${radarMode==='overall'?'active':''}`} onClick={()=>setRadarMode('overall')}>Overall</button>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-center mt-1">
          {/* Left: Radar */}
          <div className="col-md-5">
            <RadarChart
              values={radarValues}
              labels={clusters.map(c => c.key)}
              ghost={clusters.map(c => !c.built)}
            />
          </div>

          {/* Right: List */}
          <div className="col-md-7">
            <div className="row g-3">
              {clusters.map((c) => (
                <div className="col-12" key={c.key}>
                  <div className={`glass p-3 h-100 ${!c.built ? "lock" : ""}`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span className="pill">{c.key}</span>
                        <span className="sub">{c.desc}</span>
                        {!c.built && <span className="chip">Coming soon</span>}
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

      {/* QUEST BOARD — Today */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <div className="head">Quest Board — Today</div>
            <div className="sub">Chosen by your guildmaster from weakest clusters</div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="chip">Spins left: {spinsLeft}</span>
            <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={rerollAll}>Reroll all</button>
          </div>
        </div>

        <div className="row g-3 mt-2">
          {quests.slice(0,4).map((q) => (
            <div className="col-lg-6" key={q.id}>
              <div className={`glass p-3 ${q.locked ? "lock" : ""}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill">{q.tag}</span>
                    <span className="head">{q.title}</span>
                  </div>
                  <span className="sub">Reward {q.xp}</span>
                </div>
                <div className="sub mt-1">{q.note}</div>

                <div className="d-flex gap-2 flex-wrap mt-2">
                  <span className="chip">Why: {q.reason}</span>
                </div>

                <div className="d-flex align-items-center gap-2 mt-2">
                  <div className="bar flex-grow-1">
                    <div style={{ width: q.locked ? "0%" : (q.tag === "Body" ? "40%" : "0%") }} />
                  </div>
                  <div className="btn-group btn-group-sm">
                    <button className="btn btn-outline-secondary btn-ghost" disabled={q.locked} onClick={()=>acceptQuest(q.id)}>{q.accepted ? "Accepted" : "Accept"}</button>
                    <button className={`btn btn-outline-secondary btn-ghost ${q.pinned?'active':''}`} onClick={()=>togglePin(q.id)}>{q.pinned ? "Pinned" : "Pin"}</button>
                    <button className="btn btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={()=>rerollOne(q.id)}>Reroll</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* gentle nudge area for failed/deferrals (placeholder copy) */}
        <div className="sub mt-3">If a quest is missed, your guildmaster will nudge—not punish. (Rules TBD)</div>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="card-gb p-3 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Recent Achievements</div>
          <div className="sub">Custom icons will arrive later</div>
        </div>
        <div className="ach-line mt-2">
          {achievements.map((a, i) => (
            <span className="chip" key={i}>🏅 {a}</span>
          ))}
        </div>
      </div>

      <div className="text-center mt-4 sub">Dashboard · Guild Board · wireframe behaviors only</div>
    </div>
  );
}

/* --------------------------- */
/* RadarChart (SVG, no libs)   */
/* --------------------------- */
function RadarChart({ values = [25, 25, 25, 25], labels = ["Body","Mind","Spirit","Knowledge"], ghost = [false,false,false,false] }) {
  const norm = values.map(v => Math.max(0, Math.min(100, v)) / 100);

  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.40;
  const N = norm.length;
  const angleAt = (i) => (-Math.PI / 2) + (i * (2 * Math.PI / N));
  const pt = (i, r01) => {
    const a = angleAt(i);
    const r = radius * r01;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };

  const rings = [0.25, 0.5, 0.75, 1];

  const polygonPoints = norm.map((v, i) => pt(i, v).join(",")).join(" ");

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg">
        <defs>
          <linearGradient id="gbGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ad7ff"/>
            <stop offset="100%" stopColor="#ff79f6"/>
          </linearGradient>
        </defs>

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

        {/* labels */}
        {labels.map((label, i) => {
          const [x, y] = pt(i, 1.12);
          const cls = ghost[i] ? "radar-label ghost-label" : "radar-label";
          return <text key={i} x={x} y={y} className={cls}>{label}</text>;
        })}
      </svg>
    </div>
  );
}
