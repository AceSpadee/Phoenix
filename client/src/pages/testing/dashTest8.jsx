import React, { useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/**
 * Single-file prototype
 * - Minimal Navbar (Brand • Lv • Rank • Name)
 * - Guild Board header (now includes Gate Snapshot, summary, Focus chip, Open Quest Board)
 * - Clusters (Radar + List)
 * - Quest Board — Today (includes Main Quest banner at top)
 * - Achievements
 * - Page-scoped styles (uses your CSS vars: --line, --accent, etc.)
 */

export default function DashTest8() {
  // Theme wrapper (keep if your global theme expects it; otherwise safe to remove)
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"

  // HUD placeholders (wire later)
  const userLevel = 1;
  const playerName = "Your Name";
  const playerRank = "Initiate";

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAVBAR (as you specified) */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              {/* Brand (static for now) */}
              <div className="d-flex align-items-center gap-2">
                <div
                  className="d-grid place-items-center border rounded-3"
                  style={{ borderColor: "var(--line)", width: 36, height: 36, fontSize: 12 }}
                >
                  A
                </div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>

              {/* Top tabs (visual only for now) */}
              <div className="d-none d-md-flex align-items-center gap-2"></div>

              {/* User HUD */}
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-dark">{`Lv ${userLevel}`}</span>
                <span className="badge text-bg-dark">{`Rank: ${playerRank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${playerName}`}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* PAGE */}
        <div className="container-xxl py-4">
          <DashboardGuildBoard />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard: Guild Board (non-sticky), one column, medium density     */
/* ------------------------------------------------------------------ */
function DashboardGuildBoard() {
  // Clusters (only Body is “built” now)
  const clusters = [
    { key: "Body",      stat: "STR", built: true,  level: 1, xpPct: 24, color: "#6ad7ff", desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", built: false, level: 1, xpPct:  0, color: "#ff79f6", desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", built: false, level: 1, xpPct:  0, color: "#9a7dff", desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", built: false, level: 1, xpPct:  0, color: "#ffd180", desc: "Skills & wisdom" },
  ];

  // Radar scale: relative (to next level) | overall
  const [radarMode, setRadarMode] = useState("relative");
  const radarValues = useMemo(() => {
    if (radarMode === "relative") return clusters.map(c => c.xpPct); // 0..100 within current level
    const scores = clusters.map(c => c.level * 100 + c.xpPct);
    const max = Math.max(1, ...scores);
    return scores.map(s => Math.round((s / max) * 100));
  }, [radarMode, clusters]);

  // Quest Board — Today
  const seedQuests = [
    { id: "q1", tag: "Body",      title: "Push-up Ladder",    note: "2×(max−1), clean form",     xp: "~13 XP", reason: "Your Body lags; prove STR L2.", locked: false },
    { id: "q2", tag: "Mind",      title: "Focus Sprint",      note: "Single-task 10 min",        xp: "~8 XP",  reason: "Mind is veiled—trial soon.",     locked: true  },
    { id: "q3", tag: "Spirit",    title: "Respiration Drill", note: "Box 4-4-4-4 × 5",           xp: "~6 XP",  reason: "Temper the Spirit—coming.",     locked: true  },
    { id: "q4", tag: "Knowledge", title: "Study Primer",      note: "15 min topic reading",      xp: "~7 XP",  reason: "Kindle Knowledge—coming.",       locked: true  },
  ];
  const [quests, setQuests] = useState(seedQuests);
  const [spinsLeft, setSpinsLeft] = useState(2);

  const togglePin   = (id) => setQuests(qs => qs.map(q => q.id === id ? ({ ...q, pinned: !q.pinned }) : q));
  const acceptQuest = (id) => setQuests(qs => qs.map(q => q.id === id ? ({ ...q, accepted: true }) : q));
  const rerollOne   = (id) => {
    if (spinsLeft <= 0) return;
    setSpinsLeft(n => n - 1);
    setQuests(qs => qs.map(q =>
      q.id === id
        ? ({ ...q, title: q.title + " (rerolled)", note: "New variation (placeholder)" })
        : q
    ));
  };
  const rerollAll   = () => {
    if (spinsLeft <= 0) return;
    setSpinsLeft(n => n - 1);
    setQuests(qs => qs.map(q => ({ ...q, title: q.title + " (rerolled)", note: "New variation (placeholder)" })));
  };

  // Main Quest focus + gate requirements (lives with Quest Board)
  const [mqFocus, setMqFocus] = useState(false);
  const [showReqs, setShowReqs] = useState(false);
  const mainQuestReqs = [
    { cluster: "Body",      targetLevel: 2, currentLevel: 1, xpPct: 24, built: true  },
    { cluster: "Mind",      targetLevel: 2, currentLevel: 1, xpPct: 0,  built: false },
    { cluster: "Spirit",    targetLevel: 2, currentLevel: 1, xpPct: 0,  built: false },
    { cluster: "Knowledge", targetLevel: 2, currentLevel: 1, xpPct: 0,  built: false },
  ];
  const continueMainQuest = () => setMqFocus(true);

  // Header jump button → Quest Board
  const questBoardRef = useRef(null);
  function jumpToQuestBoard() {
    questBoardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const achievements = ["Strength L1", "First Session", "Warm-up Mastery", "Consistency Day 1", "Mobility Start"];

  return (
    <div className="gb">
      {/* Page-scoped styles */}
      <style>{`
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
        .gb .btn-ghost { border-color: var(--line); }
        .gb .btn-ghost:hover { background: rgba(255,121,246,.12) }

        /* Radar */
        .gb .radar-wrap { position: relative; width: 100%; max-width: 340px; margin: 0 auto; }
        .gb .radar-svg { width: 100%; height: auto; display: block; }
        .gb .radar-grid { stroke: var(--line); stroke-dasharray: 3 3; fill: none; opacity: .9; }
        .gb .radar-axis { stroke: var(--line); stroke-dasharray: 2 4; }
        .gb .radar-fill { fill: url(#gbGradient); fill-opacity: .22; stroke: #ff79f6; stroke-width: 2; }
        .gb .radar-vertex { fill: #ff79f6; stroke: #ff79f6; }
        .gb .radar-label { font-size: .8rem; fill: var(--muted); text-anchor: middle; }
        .gb .ghost-label { opacity:.6 }

        /* Quest Board focus */
        .gb .dim { opacity: .55; transition: opacity .2s ease; }
        .gb .mq-highlight { box-shadow: 0 0 0 1px var(--accent) inset, 0 0 24px rgba(255, 121, 246, .12); }
        .gb .chip-on { background: rgba(255,121,246,.12); border-color: #ff79f6; color: var(--text); }

        /* Gate snapshot mini bars */
        .gb .minibar { height: 8px; border:1px solid var(--line); border-radius:999px; background: rgba(255,255,255,.04); overflow:hidden }
        .gb .minibar > div { height:100%; background: linear-gradient(90deg, var(--accent), #ff8df9); }

        /* Achievements scroller */
        .gb .ach-line { display:flex; gap:.5rem; overflow:auto; padding-bottom:.25rem; }
      `}</style>

      {/* GUILD BOARD HEADER (app header with gate snapshot) */}
      <div className="card-gb p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="head">Guild Board</div>
            <div className="sub">Prove your worth. Strengthen Body, Mind, Spirit, Knowledge.</div>
          </div>

          {/* Summary chips + jump */}
          <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
            <span className="chip">Next Gate: All clusters → Lv 2</span>
            <span className="chip">
              Ready: {mainQuestReqs.filter(r => r.built && r.currentLevel >= r.targetLevel).length}/4
            </span>
            <span className={`chip ${mqFocus ? "chip-on" : ""}`}>Focus: {mqFocus ? "ON" : "OFF"}</span>
            <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={jumpToQuestBoard}>
              Open Quest Board
            </button>
          </div>
        </div>

        {/* Gate Snapshot strip */}
        <div className="row g-2 mt-3">
          {mainQuestReqs.map(r => (
            <div className="col-12 col-sm-6 col-lg-3" key={r.cluster}>
              <div className={`glass p-2 ${!r.built ? "lock" : ""}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="pill">{r.cluster}</span>
                  <span className="sub">Lv {r.currentLevel} → {r.targetLevel}</span>
                </div>
                <div className="minibar mt-2"><div style={{ width: `${r.xpPct}%` }} /></div>
                {!r.built && <div className="sub mt-1">Coming soon</div>}
              </div>
            </div>
          ))}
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
          <div className="col-md-5">
            <RadarChart
              values={radarValues}
              labels={clusters.map(c => c.key)}
              ghost={clusters.map(c => !c.built)}
            />
          </div>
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

      {/* QUEST BOARD — Today (includes Main Quest banner) */}
      <div className="card-gb p-4 mt-4" ref={questBoardRef}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <div className="head">Quest Board — Today</div>
            <div className="sub">Chosen by your guildmaster from weakest clusters</div>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className={`chip ${mqFocus ? "chip-on" : ""}`}>Main Quest Focus: {mqFocus ? "ON" : "OFF"}</span>
            {mqFocus && (
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setMqFocus(false)}>
                Clear Focus
              </button>
            )}
            <span className="chip">Spins left: {spinsLeft}</span>
            <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={rerollAll}>Reroll all</button>
          </div>
        </div>

        {/* MAIN QUEST banner (moved here) */}
        <div className="glass p-3 mt-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="pill">MAIN QUEST</span>
              <span className="head">Become Your Best Self</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={continueMainQuest}>
                Continue Main Quest
              </button>
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setShowReqs(v=>!v)}>
                {showReqs ? "Hide Gate Requirements" : "View Gate Requirements"}
              </button>
            </div>
          </div>
          <div className="bar mt-2"><div style={{ width: "18%" }}/></div>

          {/* Gate requirements foldout */}
          {showReqs && (
            <div className="glass p-2 mt-2">
              {mainQuestReqs.map((r) => (
                <div key={r.cluster} className={`d-flex align-items-center gap-2 ${!r.built ? "opacity-75" : ""}`}>
                  <span className="pill" style={{ minWidth: 92 }}>{r.cluster}</span>
                  <span className="sub">Lv {r.currentLevel} → Lv {r.targetLevel}</span>
                  <div className="bar flex-grow-1" style={{ height: 8 }}>
                    <div style={{ width: `${r.xpPct}%` }} />
                  </div>
                  {!r.built && <span className="chip">Coming soon</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quests */}
        <div className="row g-3 mt-3">
          {quests.slice(0,4).map((q) => {
            const reqForCluster = mainQuestReqs.find(r => r.cluster === q.tag);
            const contributes = !!reqForCluster && reqForCluster.built && reqForCluster.currentLevel < reqForCluster.targetLevel;
            const dim = mqFocus && !contributes;

            return (
              <div className="col-lg-6" key={q.id}>
                <div className={`glass p-3 ${q.locked ? "lock" : ""} ${dim ? "dim" : ""} ${contributes ? "mq-highlight" : ""}`}>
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
                    {contributes && <span className="chip">Counts toward Main Gate</span>}
                  </div>

                  <div className="d-flex align-items-center gap-2 mt-2">
                    <div className="bar flex-grow-1">
                      <div style={{ width: q.locked ? "0%" : (q.tag === "Body" ? "40%" : "0%") }} />
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button className="btn btn-outline-secondary btn-ghost" disabled={q.locked} onClick={()=>acceptQuest(q.id)}>
                        {q.accepted ? "Accepted" : "Accept"}
                      </button>
                      <button className={`btn btn-outline-secondary btn-ghost ${q.pinned?'active':''}`} onClick={()=>togglePin(q.id)}>
                        {q.pinned ? "Pinned" : "Pin"}
                      </button>
                      <button className="btn btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={()=>rerollOne(q.id)}>
                        Reroll
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {mqFocus && (
          <div className="sub mt-3">
            Focus shows quests that push clusters to the next gate. Others are dimmed but still available.
          </div>
        )}
      </div>

      {/* Achievements */}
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
    </div>
  );
}

/* ------------------------------------------------------ */
/* SVG Radar Chart — no external libs                     */
/* ------------------------------------------------------ */
function RadarChart({ values = [25, 25, 25, 25], labels = ["Body","Mind","Spirit","Knowledge"], ghost = [false,false,false,false] }) {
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

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg">
        <defs>
          <linearGradient id="gbGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ad7ff"/>
            <stop offset="100%" stopColor="#ff79f6"/>
          </linearGradient>
        </defs>

        {rings.map((r, i) => <circle key={i} cx={cx} cy={cy} r={radius*r} className="radar-grid" />)}
        {labels.map((_, i) => {
          const [x,y] = pt(i,1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} className="radar-axis" />;
        })}
        <polygon points={polygonPoints} className="radar-fill" />
        {norm.map((v,i)=>{const [x,y]=pt(i,v); return <circle key={i} cx={x} cy={y} r="3.5" className="radar-vertex" />;})}
        {labels.map((label,i)=>{const [x,y]=pt(i,1.12); const cls=ghost[i]?"radar-label ghost-label":"radar-label"; return <text key={i} x={x} y={y} className={cls}>{label}</text>;})}
      </svg>
    </div>
  );
}
