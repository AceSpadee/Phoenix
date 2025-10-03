import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/**
 * Dashboard with:
 * - Guild Board header (top-right chips, color-coded Gate Meter with tooltips)
 * - Radar (tooltips + glow pulse on accept)
 * - Quest Board (Gate impact chip, accept micro-toast, spins hint)
 * - Pinned strip (ghosty empty state)
 * - Achievements
 */

/* ----------------------------- */
/* Cluster color palette         */
/* ----------------------------- */
const CLUSTER_COLORS = {
  Body: "#00E5A8",       // neon teal — physical vitality
  Mind: "#FF5CC8",       // neon magenta — cognition/focus
  Spirit: "#7C6BFF",     // indigo/violet — composure/will
  Knowledge: "#FFC542",  // amber/gold — wisdom/learning
};

// helpers
function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean.length === 3 ? clean.split("").map(ch => ch + ch).join("") : clean, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return { r, g, b };
}
function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export default function DashTest13() {
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"
  const userLevel = 1;
  const playerName = "Your Name";
  const playerRank = "Initiate";

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAVBAR (minimal) */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="d-grid place-items-center border rounded-3" style={{ borderColor: "var(--line)", width: 36, height: 36, fontSize: 12 }}>
                  A
                </div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>
              <div className="d-none d-md-flex align-items-center gap-2"></div>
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
/* Dashboard: Guild Board                                             */
/* ------------------------------------------------------------------ */
function DashboardGuildBoard() {
  // Clusters (Body built; others ghost/coming soon)
  const clusters = [
    { key: "Body",      stat: "STR", built: true,  level: 1, xpPct: 24, color: CLUSTER_COLORS.Body,      desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", built: false, level: 1, xpPct:  0, color: CLUSTER_COLORS.Mind,      desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", built: false, level: 1, xpPct:  0, color: CLUSTER_COLORS.Spirit,    desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", built: false, level: 1, xpPct:  0, color: CLUSTER_COLORS.Knowledge, desc: "Skills & wisdom" },
  ];

  /* -------- Overall Level Gate (clusters-only) -------- */
  const overallLevel = useMemo(() => Math.min(...clusters.map(c => c.level)), [clusters]);
  const nextOverall  = overallLevel + 1;
  const overallReqs = useMemo(() => clusters.map(c => ({
    cluster: c.key,
    current: c.level,
    target: nextOverall,
    built: c.built,
    met: c.level >= nextOverall,
    color: c.color,
    xpPct: c.xpPct,
  })), [clusters, nextOverall]);
  const overallReadyCount = overallReqs.filter(r => r.met).length;

  // Radar scale: relative (to next level) | overall + Gate Ring toggle
  const [radarMode, setRadarMode] = useState("relative");
  const [showGateRing, setShowGateRing] = useState(true);
  const [glowCluster, setGlowCluster] = useState(null); // brief pulse target

  const radarValues = useMemo(() => {
    if (radarMode === "relative") return clusters.map(c => c.xpPct); // 0..100 within current level
    const scores = clusters.map(c => c.level * 100 + c.xpPct);
    const max = Math.max(1, ...scores);
    return scores.map(s => Math.round((s / max) * 100));
  }, [radarMode, clusters]);
  const radarColors = clusters.map(c => c.color);
  const radarGhosts = clusters.map(c => !c.built);
  const radarLabels = clusters.map(c => c.key);

  // Quest Board — Today
  const seedQuests = [
    { id: "q1", tag: "Body",      title: "Push-up Ladder",    note: "2×(max−1), clean form",     xp: "~13 XP", reason: "Your Body lags; prove STR L2.", locked: false },
    { id: "q2", tag: "Mind",      title: "Focus Sprint",      note: "Single-task 10 min",        xp: "~8 XP",  reason: "Mind is veiled—trial soon.",     locked: true  },
    { id: "q3", tag: "Spirit",    title: "Respiration Drill", note: "Box 4-4-4-4 × 5",           xp: "~6 XP",  reason: "Temper the Spirit—coming.",     locked: true  },
    { id: "q4", tag: "Knowledge", title: "Study Primer",      note: "15 min topic reading",      xp: "~7 XP",  reason: "Kindle Knowledge—coming.",       locked: true  },
  ];
  const [quests, setQuests] = useState(seedQuests);
  const [spinsLeft, setSpinsLeft] = useState(2);

  // Inline feedback + micro toast
  const [boardFeedback, setBoardFeedback] = useState("");
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1200);
  };

  // Helpers: compute gate impact for a quest (as % of remaining to next level)
  const clusterByTag = useMemo(() => Object.fromEntries(clusters.map(c => [c.key, c])), [clusters]);
  const gateReqByTag = useMemo(() => Object.fromEntries(
    [["Body",2],["Mind",2],["Spirit",2],["Knowledge",2]].map(([k,v])=>[k,v])
  ), []);
  const parseXp = (xpStr) => {
    const m = (xpStr || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  };
  function gateImpactPercent(tag, xpStr) {
    const cluster = clusterByTag[tag];
    if (!cluster) return null;
    const built = cluster.built;
    const target = gateReqByTag[tag] || (cluster.level + 1);
    if (!built || cluster.level >= target) return null;
    const remaining = Math.max(1, 100 - cluster.xpPct);
    const xp = parseXp(xpStr);
    const pct = clamp(Math.round((xp / remaining) * 100), 0, 100);
    return pct;
  }

  const togglePin = (id) =>
    setQuests(qs => qs.map(q => q.id === id ? ({ ...q, pinned: !q.pinned }) : q));

  const acceptQuest = (id) =>
    setQuests(qs => qs.map(q => {
      if (q.id !== id || q.locked) return q;
      // glow pulse on radar for this cluster
      setGlowCluster(q.tag);
      setTimeout(()=>setGlowCluster(null), 850);
      showToast("Quest accepted");
      return {
        ...q,
        accepted: true,
        warmup: q.tag === "Body", // simple placeholder rule
        feedback: "Logged. The guild watches."
      };
    }));

  const rerollOne = (id) => {
    if (spinsLeft <= 0) { setBoardFeedback("Fate’s wheel rests until dawn."); return; }
    setSpinsLeft(n => n - 1);
    setBoardFeedback("");
    setQuests(qs => qs.map(q =>
      q.id === id
        ? ({ ...q, title: q.title + " (rerolled)", note: "New variation (placeholder)", feedback: "Fate spins anew." })
        : q
    ));
  };

  const rerollAll = () => {
    if (spinsLeft <= 0) { setBoardFeedback("Fate’s wheel rests until dawn."); return; }
    setSpinsLeft(n => n - 1);
    setBoardFeedback("");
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
  const gateReadyCount = mainQuestReqs.filter(r => r.built && r.currentLevel >= r.targetLevel).length;
  const continueMainQuest = () => setMqFocus(true);

  // Header jump → Quest Board + View Gates
  const questBoardRef = useRef(null);
  const headerRef = useRef(null);
  const jumpToQuestBoard = () => questBoardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const viewGates = () => { setShowReqs(true); jumpToQuestBoard(); };

  // Header: quest summary counts
  const activeCount   = useMemo(() => quests.filter(q => q.accepted).length, [quests]);
  const pinnedCount   = useMemo(() => quests.filter(q => q.pinned).length, [quests]);
  const unlockedCount = useMemo(() => quests.filter(q => !q.locked).length, [quests]);

  // Header: guildmaster tip (weakest built cluster)
  const weakestBuilt = useMemo(() => {
    const built = clusters.filter(c => c.built);
    if (!built.length) return null;
    return built.reduce((min, c) => (c.xpPct < min.xpPct ? c : min), built[0]);
  }, [clusters]);

  // Header: reset countdown (to 12:00 AM local)
  const [resetIn, setResetIn] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const nextMidnight = new Date(now);
      nextMidnight.setHours(24,0,0,0);
      const ms = nextMidnight - now;
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const pad = (n) => String(n).padStart(2,"0");
      setResetIn(`${pad(h)}:${pad(m)}:${pad(s)}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Sticky "Start Daily Run" bar (appears once header leaves viewport)
  const [showRunBar, setShowRunBar] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setShowRunBar(!entry || !entry.isIntersecting);
    }, { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const firstAccepted = quests.find(q => q.accepted);
  const onStartRun = () => {
    jumpToQuestBoard();
    setBoardFeedback(firstAccepted ? `Starting: ${firstAccepted.title} (${firstAccepted.tag})` : "Pick a quest to begin your run.");
  };

  // Achievements + tease + boon
  const achievements = ["Strength L1", "First Session", "Warm-up Mastery", "Consistency Day 1", "Mobility Start"];
  const nextAchievement = { name: "Strength L2 Badge", remaining: 2 };
  const dailyBoon = "Guild Boon: +10% XP on Body quests today";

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
        .gb .bar > div { height:100%; background: linear-gradient(90deg, var(--accent), #ff8df9); }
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
        .gb .radar-vertex { stroke-width: 0; }
        .gb .radar-vertex.glow { filter: drop-shadow(0 0 6px rgba(255,255,255,.5)) drop-shadow(0 0 12px rgba(255,255,255,.35)); }
        .gb .radar-label { font-size: .8rem; text-anchor: middle; }

        /* Gate Meter */
        .gb .gate-meter { display:flex; gap:6px }
        .gb .gate-meter .seg { flex:1; height:10px; border-radius:999px; border:1px solid var(--line); background:rgba(255,255,255,.06) }

        /* Quest Board focus */
        .gb .dim { opacity: .55; transition: opacity .2s ease; }
        .gb .mq-highlight { box-shadow: 0 0 0 1px var(--accent) inset, 0 0 24px rgba(255, 121, 246, .12); }
        .gb .chip-on { background: rgba(255,121,246,.12); border-color: #ff79f6; color: var(--text); }

        /* Achievements scroller */
        .gb .ach-line { display:flex; gap:.5rem; overflow:auto; padding-bottom:.25rem; }

        /* Sticky run bar */
        .gb .runbar { position: sticky; top: 0; z-index: 1020;
          background: linear-gradient(180deg, rgba(17,26,46,.96), rgba(17,26,46,.92));
          border-bottom: 1px solid var(--line);
        }

        /* Top-right corner summary group */
        .gb .gb-header { position: relative; }
        .gb .gb-header .corner-group {
          position: absolute;
          top: 14px;
          right: 14px;
          display: flex;
          gap: .5rem;
          flex-wrap: wrap;
          justify-content: flex-end;
          max-width: min(65%, 720px);
        }
        @media (max-width: 576px) {
          .gb .gb-header .corner-group {
            position: static;
            margin-top: .5rem;
            justify-content: flex-start;
          }
        }

        /* Toast */
        .gb .toaster { position: fixed; top: 12px; left:50%; transform: translateX(-50%);
          background: rgba(20,28,48,.95); color: var(--text); border: 1px solid var(--line);
          border-radius: 10px; padding: .5rem .8rem; z-index: 9999;
          box-shadow: 0 10px 30px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.03);
          animation: toastpop .15s ease-out;
        }
        @keyframes toastpop { from { transform: translateX(-50%) scale(.98); opacity:.0 } to { transform: translateX(-50%) scale(1); opacity:1 } }

        @media (prefers-reduced-motion: reduce) {
          .gb .mq-highlight { box-shadow: 0 0 0 1px var(--accent) inset; }
        }
      `}</style>

      {/* Sticky "Start Daily Run" bar */}
      {showRunBar && (
        <div className="runbar py-2">
          <div className="container-xxl d-flex align-items-center gap-2">
            <span className="pill">Daily Run</span>
            <span className="sub">
              {firstAccepted ? <>Next up: <strong>{firstAccepted.title}</strong> ({firstAccepted.tag})</> : "Choose a quest to begin."}
            </span>
            <button className="btn btn-sm btn-primary ms-auto" onClick={onStartRun}>Start</button>
          </div>
        </div>
      )}

      {/* Micro Toast */}
      {toast && <div className="toaster">✨ {toast}</div>}

      {/* GUILD BOARD HEADER */}
      <div className="card-gb p-4 gb-header" ref={headerRef}>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="head">Guild Board</div>
            <div className="sub">Prove your worth. Strengthen Body, Mind, Spirit, Knowledge.</div>

            {/* Guildmaster tip */}
            <div className="sub mt-2">
              {weakestBuilt
                ? <>Guildmaster: Your <strong>{weakestBuilt.key}</strong> needs proof. Push it toward Lv {nextOverall}.</>
                : <>Guildmaster: Awaiting trials…</>}
            </div>

            {/* === OVERALL GATE — Gate Meter (compact & color-coded) === */}
            <div className="glass p-2 mt-2">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="pill">OVERALL LEVEL</span>
                  <span className="head">Lv {overallLevel} → Lv {nextOverall}</span>
                </div>
                <span className="chip">Ready {overallReadyCount}/{clusters.length}</span>
              </div>

              <div className="gate-meter mt-2" aria-label="Overall gate readiness">
                {overallReqs.map((r)=>(
                  <div
                    key={r.cluster}
                    className="seg"
                    title={`${r.cluster}: need Lv ${r.target} • now Lv ${r.current}, ${r.xpPct}/100 XP${r.met?' • ✅ ready':''}${!r.built?' • coming soon':''}`}
                    style={{
                      borderColor: rgba(r.color, r.met ? 0.9 : 0.5),
                      background: r.met
                        ? r.color
                        : r.built
                          ? rgba(r.color, 0.15)
                          : rgba(r.color, 0.06)
                    }}
                  />
                ))}
              </div>

              <div className="sub mt-1">
                {overallReadyCount===clusters.length
                  ? "All clusters meet the gate."
                  : <>Blockers: {overallReqs.filter(r=>!r.met).map(r=>r.cluster).join(", ") || "—"}</>}
              </div>
            </div>

            {/* Tease + Boon */}
            <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
              <span className="chip">Next unlock: <strong>{nextAchievement.name}</strong> ({nextAchievement.remaining} quests)</span>
              <span className="chip">{dailyBoon}</span>
            </div>
          </div>
        </div>

        {/* Top-right corner summary group */}
        <div className="corner-group">
          <span className="chip">Reset in {resetIn}</span>
          <span className="chip">Active: {activeCount}</span>
          <span className="chip">Pinned: {pinnedCount}</span>
          <span className="chip">Unlocked: {unlockedCount}</span>
          <span className="chip">Gate readiness: <strong>{gateReadyCount}/4</strong></span>
          <span className={`chip ${mqFocus ? "chip-on" : ""}`}>Focus: {mqFocus ? "ON" : "OFF"}</span>
          <span className="chip">Spins: {spinsLeft}</span>
          <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={jumpToQuestBoard}>
            Open Quest Board
          </button>
          <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={viewGates}>
            View Gates
          </button>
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
            {/* Gate ring toggle */}
            <div className="form-check form-switch ms-2">
              <input className="form-check-input" type="checkbox" role="switch" id="gateRing" checked={showGateRing} onChange={(e)=>setShowGateRing(e.target.checked)} />
              <label className="form-check-label small text-secondary" htmlFor="gateRing">Gate ring</label>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-center mt-1">
          <div className="col-md-5">
            <RadarChart
              values={radarValues}
              labels={radarLabels}
              ghost={radarGhosts}
              colors={radarColors}
              infos={clusters}
              mode={radarMode}
              highlight={glowCluster}
              showGateRing={showGateRing}
            />
            <div className="text-secondary small mt-2">
              Radar shows progress to the next gate. Switch to “Overall” for lifetime scaling.
            </div>
          </div>
          <div className="col-md-7">
            <div className="row g-3">
              {clusters.map((c) => (
                <div className="col-12" key={c.key}>
                  <div className={`glass p-3 h-100 ${!c.built ? "lock" : ""}`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        {/* Colorized cluster pill */}
                        <span
                          className="pill"
                          style={{
                            borderColor: c.color,
                            color: c.color,
                            background: rgba(c.color, 0.10),
                          }}
                          title={`${c.key} — Lv ${c.level} • ${c.xpPct}/100 XP`}
                        >
                          {c.key}
                        </span>
                        <span className="sub">{c.desc}</span>
                        {!c.built && <span className="chip">Coming soon</span>}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="sub">{c.stat}</span>
                        <span className="pill">Lv {c.level}</span>
                      </div>
                    </div>
                    {/* Colorized progress bar */}
                    <div className="bar mt-2" title={`XP ${c.xpPct}/100`}>
                      <div style={{
                        width: `${c.xpPct}%`,
                        background: c.color,
                        boxShadow: `0 0 12px ${rgba(c.color, 0.45)} inset`,
                      }}/>
                    </div>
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
            <span className="chip" title="2 spins/day • resets at 12:00 AM">Spins left: {spinsLeft}</span>
            <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={rerollAll}>Reroll all</button>
            <div className="text-secondary small w-100"></div>
          </div>
          <div className="text-secondary small">
            2 spins/day • resets at 12:00 AM
          </div>
        </div>

        {/* MAIN QUEST banner */}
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

        {/* PINNED STRIP */}
        <PinnedStrip pinned={quests.filter(q=>q.pinned)} onStart={jumpToQuestBoard} />

        {/* Board-level feedback + empty-state hints */}
        {boardFeedback && <div className="text-secondary small mt-2">{boardFeedback}</div>}
        {quests.every(q => !q.accepted) && (
          <div className="glass p-2 mt-2 text-secondary small">Accept a quest to begin today’s run.</div>
        )}
        {spinsLeft === 0 && (
          <div className="text-secondary small mt-2">Rerolls reset at 12:00 AM.</div>
        )}

        {/* Quests */}
        <div className="row g-3 mt-3">
          {quests.slice(0,4).map((q) => {
            const reqForCluster = mainQuestReqs.find(r => r.cluster === q.tag);
            const contributes = Boolean(
              reqForCluster &&
              reqForCluster.built &&
              reqForCluster.currentLevel < reqForCluster.targetLevel
            );
            const dim = mqFocus && !contributes;
            const impact = gateImpactPercent(q.tag, q.xp); // may be null

            return (
              <div className="col-lg-6" key={q.id}>
                <div className={`glass p-3 ${q.locked ? "lock" : ""} ${dim ? "dim" : ""} ${contributes ? "mq-highlight" : ""}`}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{
                          borderColor: CLUSTER_COLORS[q.tag],
                          color: CLUSTER_COLORS[q.tag],
                          background: rgba(CLUSTER_COLORS[q.tag], 0.10),
                        }}
                        title={`${q.tag} quest`}
                      >
                        {q.tag}
                      </span>
                      <span className="head">{q.title}</span>
                    </div>
                    <span className="sub">Reward {q.xp}</span>
                  </div>

                  {/* Inline feedback + safety nudge */}
                  {q.feedback && <div className="text-secondary small mt-1">{q.feedback}</div>}
                  {q.accepted && q.warmup && <div className="chip mt-1">⚠️ Warm-up recommended</div>}

                  <div className="sub mt-1">{q.note}</div>

                  <div className="d-flex gap-2 flex-wrap mt-2">
                    <span className="chip">Why: {q.reason}</span>
                    {typeof impact === "number" && (
                      <span
                        className="chip"
                        style={{
                          borderColor: CLUSTER_COLORS[q.tag],
                          color: CLUSTER_COLORS[q.tag],
                          background: rgba(CLUSTER_COLORS[q.tag], 0.12),
                        }}
                        title="Estimated contribution toward next gate"
                      >
                        Gate +{impact}%
                      </span>
                    )}
                    {contributes && <span className="chip">Counts toward Main Gate</span>}
                  </div>

                  <div className="d-flex align-items-center gap-2 mt-2">
                    <div className="bar flex-grow-1" title="Quest progress placeholder">
                      <div style={{
                        width: q.locked ? "0%" : (q.tag === "Body" ? "40%" : "0%"),
                        background: CLUSTER_COLORS[q.tag],
                        boxShadow: `0 0 12px ${rgba(CLUSTER_COLORS[q.tag], 0.45)} inset`,
                      }} />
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

/* ---------------------- */
/* Pinned Strip Component */
/* ---------------------- */
function PinnedStrip({ pinned = [], onStart = ()=>{} }) {
  if (!pinned.length) {
    return (
      <div className="glass p-2 mt-3 text-secondary small d-flex align-items-center gap-2">
        <span style={{fontSize:'1.1rem'}}>👻</span>
        No pinned quests yet. Pin one to keep it here.
      </div>
    );
  }
  const show = pinned.slice(0, 2);
  return (
    <div className="glass p-2 mt-3">
      <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="pill">PINNED</span>
          {show.map(p => (
            <div key={p.id} className="d-flex align-items-center gap-2">
              <span className="chip">{p.title}</span>
              <div className="bar" style={{ width: 120, height: 8 }}>
                <div style={{
                  width: p.accepted ? "40%" : "0%",
                  background: CLUSTER_COLORS[p.tag] || "var(--accent)",
                  boxShadow: `0 0 12px ${rgba(CLUSTER_COLORS[p.tag] || "#ff79f6", 0.45)} inset`,
                }} />
              </div>
              <span className="sub">{p.xp}</span>
            </div>
          ))}
        </div>
        <div className="text-secondary small d-none d-md-block">Tip: Pin 1–2 quests to keep them handy.</div>
        <button className="btn btn-sm btn-outline-secondary btn-ghost ms-auto" onClick={onStart}>Start</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ */
/* SVG Radar Chart — tooltips + optional highlight        */
/* ------------------------------------------------------ */
function RadarChart({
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

  // tooltip helper per index
  const tip = (i) => {
    const name = labels[i];
    const info = infos[i] || { level: 1, xpPct: 0, built: true };
    if (mode === "relative") {
      return `${name}: ${info.xpPct}/100 to Lv ${info.level + 1}`;
    }
    return `${name}: Lv ${info.level} • ${info.xpPct}% XP`;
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
        {/* Gate ring (next-level boundary) */}
        {showGateRing && <circle cx={cx} cy={cy} r={radius} className="gate-ring" stroke="var(--accent)" strokeDasharray="2 4" fill="none" opacity=".65" />}
        {/* Polygon */}
        <polygon points={polygonPoints} className="radar-fill" />
        {/* Vertices + Labels (color-coded by cluster) */}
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
