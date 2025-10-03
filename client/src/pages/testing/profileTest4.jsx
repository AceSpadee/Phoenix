// Profile.jsx
import React, { useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/** 
 * Profile Page (single file)
 * - Identity banner (avatar, name, rank, level) + Featured Medals
 * - Ascension Summary (Overall Gate Meter + blockers)
 * - Streak (days + heatline)
 * - Titles & Motto (editable, persisted to localStorage)
 * - Cluster Mastery (color-coded)
 * - Stats by Cluster (Body: ALL sections with sort • Others: ghosted lists)
 * - Achievements (scrollable chips; click to feature up to 3)
 * - Cosmetics inventory (slots)
 * - Quest Tendencies (compact stats)
 * - Recent history (short timeline)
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

export default function ProfileTest4() {
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"

  // Persisted: Title & Motto
  const [userTitle, setUserTitle] = useState("Rising Adventurer");
  const [motto, setMotto] = useState("Calm is power.");
  useEffect(() => {
    try {
      const t = localStorage.getItem("ascend.title");
      const m = localStorage.getItem("ascend.motto");
      if (t) setUserTitle(t);
      if (m) setMotto(m);
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("ascend.title", userTitle); } catch {}
  }, [userTitle]);
  useEffect(() => {
    try { localStorage.setItem("ascend.motto", motto); } catch {}
  }, [motto]);

  const titleOptions = ["Rising Adventurer", "Initiate of Gates", "Disciplined Seeker", "Guild Pathfinder"];

  // Mocked user data (wireframe/demo)
  const user = {
    name: "Your Name",
    rank: "Initiate",
    level: 1,
    title: userTitle,
    streakDays: 6,
    totalQuests: 18,
    joinedDaysAgo: 12,
  };

  const clusters = [
    { key: "Body",      stat: "STR", level: 1, xpPct: 24, color: CLUSTER_COLORS.Body,      desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", level: 1, xpPct:  0, color: CLUSTER_COLORS.Mind,      desc: "Attention & cognition", ghost:true },
    { key: "Spirit",    stat: "WIL", level: 1, xpPct:  0, color: CLUSTER_COLORS.Spirit,    desc: "Grit & composure",      ghost:true },
    { key: "Knowledge", stat: "INT", level: 1, xpPct:  0, color: CLUSTER_COLORS.Knowledge, desc: "Skills & wisdom",       ghost:true },
  ];

  const achievements = [
    "First Session", "Warm-up Mastery", "Consistency Day 1", "Strength L1",
    "Explorer", "Early Riser", "Hydration Pro", "Mobility Start"
  ];

  // Featured medals (persist)
  const [featured, setFeatured] = useState([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ascend.featured");
      if (raw) setFeatured(JSON.parse(raw));
      else setFeatured(achievements.slice(0, 3)); // default first 3
    } catch {
      setFeatured(achievements.slice(0, 3));
    }
  }, []);
  useEffect(() => {
    try { localStorage.setItem("ascend.featured", JSON.stringify(featured)); } catch {}
  }, [featured]);

  const toggleFeatured = (name) => {
    setFeatured((prev) => {
      const has = prev.includes(name);
      if (has) return prev.filter((x) => x !== name);
      if (prev.length < 3) return [...prev, name];
      // Replace the oldest (front) with new
      const next = [...prev.slice(1), name];
      return next;
    });
  };

  const cosmetics = [
    { slot: "Emblem",   equipped: "New Moon", rarity: "Uncommon" },
    { slot: "Aura",     equipped: "Aurora Veil", rarity: "Rare" },
    { slot: "Accent",   equipped: "Magenta Flux", rarity: "Common" },
    { slot: "Banner",   equipped: null, rarity: null },
  ];

  const history = [
    { when: "Today 07:32", what: "Body • Push-up Ladder", result: "+13 XP", note: "Clean form" },
    { when: "Yesterday",   what: "Body • Mobility Flow",  result: "+8 XP",  note: "Hips unlocked" },
    { when: "2 days ago",  what: "Body • Walk 20m",       result: "+5 XP",  note: "Fresh air" },
  ];

  /* ---------- Ascension Summary (Overall Gate Meter) ---------- */
  const overallLevel = useMemo(() => Math.min(...clusters.map(c => c.level)), [clusters]);
  const nextOverall  = overallLevel + 1;
  const overallReqs = useMemo(() => clusters.map(c => ({
    cluster: c.key,
    current: c.level,
    target: nextOverall,
    built: !c.ghost,  // ghost == not built
    met: c.level >= nextOverall,
    color: c.color,
    xpPct: c.xpPct,
  })), [clusters, nextOverall]);
  const overallReadyCount = overallReqs.filter(r => r.met).length;
  const blockers = overallReqs.filter(r => !r.met).map(r => r.cluster);

  const readyClusters = useMemo(()=>clusters.filter(c => c.xpPct>=100).map(c=>c.key),[clusters]);

  /* ---------- Quest Tendencies (demo stats) ---------- */
  const tendencies = {
    completionRate: 88,        // %
    avgDaily: 1.7,             // quests/day
    rerolls7d: 2,              // last 7 days
    mostPlayed: "Body",        // cluster
    timeOfDay: "Morning",      // typical
    pinRate: 36,               // %
  };

  /* ---------- ALL SECTIONS (Body live; others ghost placeholders) ---------- */
  const [bodySort, setBodySort] = useState("weakest"); // 'weakest' | 'alpha'

  const bodySectionsAllRaw = [
    { key: "Strength",                       lvl: 1, xp: 36 },
    { key: "Endurance",                      lvl: 1, xp: 22 },
    { key: "Agility",                        lvl: 1, xp: 10 },
    { key: "Flexibility & Mobility",         lvl: 1, xp: 18 },
    { key: "Balance & Stability",            lvl: 1, xp: 12 },
    { key: "Performance",                    lvl: 1, xp: 15 },
    { key: "Specialized Skills",             lvl: 1, xp: 8  },
    { key: "Health & Vitality",              lvl: 1, xp: 28 },
    { key: "Integrated Mastery / Capstone",  lvl: 1, xp: 4  },
  ];
  const bodySectionsAll = useMemo(() => {
    const arr = [...bodySectionsAllRaw];
    if (bodySort === "alpha") {
      arr.sort((a, b) => a.key.localeCompare(b.key));
    } else {
      arr.sort((a, b) => a.xp - b.xp || a.key.localeCompare(b.key)); // weakest first
    }
    return arr;
  }, [bodySort]);

  // Ghosted lists — update names to your actual map when ready
  const mindSectionsAll = [
    "Focus", "Attention Control", "Mindfulness", "Discipline",
    "Cognitive Flexibility", "Stress Regulation", "Deep Work"
  ];
  const spiritSectionsAll = [
    "Willpower", "Resilience", "Calm", "Breathwork",
    "Grit", "Emotional Regulation", "Presence"
  ];
  const knowledgeSectionsAll = [
    "Learning", "Study Systems", "Problem-Solving", "Creativity",
    "Communication", "Domain Mastery", "Meta-Skills"
  ];

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAVBAR (minimal, same pattern as dashboard) */}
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
                <span className="badge text-bg-dark">{`Lv ${user.level}`}</span>
                <span className="badge text-bg-dark">{`Rank: ${user.rank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${user.name}`}</span>
              </div>
            </div>
          </div>
        </nav>

        <div className="container-xxl py-4 pf">
          <style>{`
            .pf .card { border:1px solid var(--line); border-radius:16px; background:linear-gradient(180deg, rgba(17,26,46,.9), rgba(17,26,46,.82)); box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.03); }
            .pf .head { font-weight:600; letter-spacing:.2px }
            .pf .sub { color: var(--muted); font-size:.92rem }
            .pf .pill { border:1px solid var(--line); border-radius:999px; padding:.18rem .6rem; font-size:.82rem; color:var(--text); background:rgba(255,255,255,.03) }
            .pf .chip { border:1px solid var(--line); border-radius:10px; padding:.26rem .6rem; font-size:.82rem; color:var(--muted); background:rgba(255,255,255,.03) }
            .pf .glass { background: rgba(255,255,255,.03); border:1px solid var(--line); border-radius:12px }

            .pf .bar { height:12px; border:1px solid var(--line); border-radius:999px; background: rgba(255,255,255,.045); overflow:hidden }
            .pf .bar > div { height:100%; background: linear-gradient(90deg, var(--accent), #ff8df9); }

            .pf .avatar { width:96px; height:96px; border-radius:50%; position:relative; display:grid; place-items:center; color:#fff; font-weight:600; }
            .pf .avatar::before { content:""; position:absolute; inset:-2px; border-radius:50%; background:
              conic-gradient(from 0deg, #6ad7ff, #ff79f6, #6ad7ff);
              filter: blur(6px); opacity:.6;
            }
            .pf .avatar-inner { position:relative; width:88px; height:88px; border-radius:50%; background: rgba(255,255,255,.06); border:1px solid var(--line); backdrop-filter: blur(2px); }

            .pf .streak-grid { display:grid; grid-template-columns: repeat(14, 10px); gap:6px; }
            .pf .streak-cell { width:10px; height:10px; border-radius:3px; background: rgba(255,255,255,.06); border:1px solid var(--line); }
            .pf .streak-cell.on { background: var(--accent); border-color: var(--accent); }

            .pf .ach-line { display:flex; gap:.5rem; overflow:auto; padding-bottom:.25rem; }
            .pf .ach-line::-webkit-scrollbar { height: 8px; }
            .pf .ach-line::-webkit-scrollbar-thumb { background: rgba(255,255,255,.15); border-radius: 999px; }

            .pf .slot { border:1px dashed var(--line); border-radius:12px; min-height:72px; display:grid; place-items:center; color:var(--muted); background: rgba(255,255,255,.02) }
            .pf .slot .name { color: var(--text); }
            .pf .slot.badge { border-style: solid; }

            .pf .timeline .dot { width:10px; height:10px; border-radius:50%; background: var(--accent); margin-right:8px; }
            .pf .timeline .item { display:flex; align-items:flex-start; gap:.5rem; }

            /* Gate Meter (Ascension Summary) */
            .pf .gate-meter { display:flex; gap:6px }
            .pf .gate-meter .seg { flex:1; height:10px; border-radius:999px; border:1px solid var(--line); background:rgba(255,255,255,.06) }

            /* Stats cards */
            .pf .stat-item { display:flex; align-items:center; justify-content:space-between; border:1px solid var(--line); border-radius:10px; padding:.4rem .6rem; }
            .pf .ghost-card { opacity:.65; filter:saturate(.85); position:relative; }
            .pf .corner-chip { position:absolute; top:8px; right:8px; }

            /* Two-column list inside stats cards on lg+ */
            @media (min-width: 992px) {
              .pf .two-col { columns: 2; column-gap: 16px; }
              .pf .two-col .stat-item { break-inside: avoid; margin-bottom: 10px; }
            }

            /* Featured medals styling */
            .pf .medal-chip { border-color: var(--accent); color: var(--text); background: rgba(255, 121, 246, .10); }
            .pf .chip.pin { cursor:pointer; }
            .pf .chip.pin.active { border-color: var(--accent); background: rgba(255,121,246,.12); color: var(--text); }
          `}</style>

          {/* HERO */}
          <div className="card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
              {/* Identity */}
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  <div className="avatar-inner d-grid place-items-center">
                    <span style={{fontSize:24}}>A</span>
                  </div>
                </div>
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <div className="head" style={{fontSize:"1.25rem"}}>{user.name}</div>
                    <span className="chip">{user.title}</span>
                  </div>
                  <div className="sub mt-1">Rank <strong>{user.rank}</strong> • Lv <strong>{user.level}</strong></div>
                  <div className="sub mt-1" title="Your motto">{motto}</div>

                  {/* Featured medals row */}
                  {featured.length > 0 && (
                    <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
                      {featured.map((m) => (
                        <span key={m} className="chip medal-chip">🏅 {m}</span>
                      ))}
                    </div>
                  )}

                  {/* Quick chips */}
                  <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
                    <span className="pill">🔥 Streak: {user.streakDays} days</span>
                    <span className="pill">Quests: {user.totalQuests}</span>
                    <span className="pill">Joined: {user.joinedDaysAgo} days ago</span>
                    {readyClusters.length>0 && <span className="pill">Gates ready: {readyClusters.join(", ")}</span>}
                  </div>
                </div>
              </div>

              {/* Quick actions */}
              <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
                <button className="btn btn-sm btn-outline-secondary">Edit Profile</button>
                <button className="btn btn-sm btn-outline-secondary">Change Title</button>
                <button className="btn btn-sm btn-outline-secondary">Manage Cosmetics</button>
              </div>
            </div>
          </div>

          {/* ASCENSION SUMMARY (Overall Gate Meter) */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <span className="pill">OVERALL LEVEL</span>
                <div className="head">Lv {overallLevel} → Lv {nextOverall}</div>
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

            <div className="sub mt-2">
              {blockers.length===0 ? "All clusters meet the gate." : <>Blockers: {blockers.join(", ")}</>}
            </div>
          </div>

          {/* GRID: Streak + Titles & Motto */}
          <div className="row g-4 mt-4">
            {/* STREAK */}
            <div className="col-lg-5">
              <div className="card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="head">Consistency Streak</div>
                  <span className="chip">Resets 12:00 AM</span>
                </div>

                <div className="d-flex align-items-center gap-3 mt-3">
                  <div className="display-5 fw-semibold">{user.streakDays}</div>
                  <div className="sub">days in a row</div>
                </div>

                {/* 14-day heatline */}
                <div className="streak-grid mt-3" aria-label="14 day streak heatline">
                  {Array.from({length:14}).map((_,i)=>{
                    const on = i >= (14 - user.streakDays);
                    return <div key={i} className={`streak-cell ${on?"on":""}`} title={on?"Active":"Missed"} />;
                  })}
                </div>

                <div className="sub mt-3">Keep it calm and steady. Small quests count.</div>
              </div>
            </div>

            {/* TITLES & MOTTO */}
            <div className="col-lg-7">
              <div className="card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="head">Titles &amp; Motto</div>
                  <div className="sub">Customize how the guild sees you</div>
                </div>

                <div className="row g-3 mt-1">
                  <div className="col-12">
                    <label className="form-label sub">Current Title</label>
                    <select
                      className="form-select form-select-sm bg-dark text-light border-secondary"
                      value={userTitle}
                      onChange={(e)=>setUserTitle(e.target.value)}
                    >
                      {titleOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label sub">Motto</label>
                    <input
                      type="text"
                      className="form-control form-control-sm bg-dark text-light border-secondary"
                      value={motto}
                      onChange={(e)=>setMotto(e.target.value)}
                      maxLength={80}
                      placeholder="Your oath in one line"
                    />
                    <div className="sub mt-1">Saved locally on this device.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CLUSTER MASTERY */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Cluster Mastery</div>
              <div className="sub">Levels & XP toward next gate</div>
            </div>

            <div className="row g-3 mt-1">
              {clusters.map(c=>(
                <div className="col-12" key={c.key}>
                  <div className={`glass p-3 ${c.ghost?"opacity-75":""}`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="pill"
                          style={{
                            borderColor: c.color,
                            color: c.color,
                            background: rgba(c.color, 0.10),
                          }}
                          title={`${c.key} • Lv ${c.level}`}
                        >
                          {c.key}
                        </span>
                        <span className="sub">{c.desc}</span>
                        {c.ghost && <span className="chip">Coming soon</span>}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="sub">{c.stat}</span>
                        <span className="pill">Lv {c.level}</span>
                      </div>
                    </div>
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

          {/* STATS BY CLUSTER — full lists; Body has sort control */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Stats by Cluster</div>
              <div className="sub">All tracked sections inside each cluster</div>
            </div>

            <div className="row g-4 mt-1">
              {/* Body — ACTIVE, full list + sort */}
              <div className="col-12">
                <div className="glass p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{
                          borderColor: CLUSTER_COLORS.Body,
                          color: CLUSTER_COLORS.Body,
                          background: rgba(CLUSTER_COLORS.Body, 0.10),
                        }}
                      >
                        Body
                      </span>
                      <span className="sub">All sections & progress</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="sub">Sort:</span>
                      <div className="btn-group btn-group-sm" role="group" aria-label="Body sections sort">
                        <button className={`btn btn-outline-secondary ${bodySort==='weakest'?'active':''}`} onClick={()=>setBodySort('weakest')}>Weakest first</button>
                        <button className={`btn btn-outline-secondary ${bodySort==='alpha'?'active':''}`} onClick={()=>setBodySort('alpha')}>Name A-Z</button>
                      </div>
                      <span className="chip">Lv {clusters.find(c=>c.key==="Body")?.level}</span>
                    </div>
                  </div>

                  <div className="mt-3 two-col">
                    {bodySectionsAll.map(s => (
                      <div className="stat-item" key={s.key} title={`${s.key} • L${s.lvl} • ${s.xp}/100`}>
                        <div className="d-flex align-items-center gap-2">
                          <span className="sub text-truncate" style={{ maxWidth: 220 }} title={s.key}>{s.key}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2" style={{minWidth:220}}>
                          <span className="pill">Lv {s.lvl}</span>
                          <div className="bar" style={{width:140, height:8}}>
                            <div style={{
                              width: `${s.xp}%`,
                              background: CLUSTER_COLORS.Body,
                              boxShadow: `0 0 12px ${rgba(CLUSTER_COLORS.Body, 0.45)} inset`,
                            }}/>
                          </div>
                          <span className="sub" style={{width:52, textAlign:'right'}}>{s.xp}/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mind — GHOSTED, full list */}
              <div className="col-12">
                <div className="glass p-3 h-100 ghost-card">
                  <div className="d-flex justify-content-between align-items-center position-relative">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{
                          borderColor: CLUSTER_COLORS.Mind,
                          color: CLUSTER_COLORS.Mind,
                          background: rgba(CLUSTER_COLORS.Mind, 0.08),
                        }}
                      >
                        Mind
                      </span>
                      <span className="sub">All sections (coming)</span>
                    </div>
                    <span className="chip corner-chip">Coming soon</span>
                  </div>
                  <div className="mt-3 two-col">
                    {mindSectionsAll.map(name => (
                      <div className="stat-item" key={`mind-${name}`}>
                        <div className="sub">{name}</div>
                        <div className="d-flex align-items-center gap-2" style={{minWidth:220}}>
                          <span className="pill">Lv 1</span>
                          <div className="bar" style={{width:140, height:8}}>
                            <div style={{ width: `0%`, background: CLUSTER_COLORS.Mind }}/>
                          </div>
                          <span className="sub" style={{width:52, textAlign:'right'}}>0/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Spirit — GHOSTED, full list */}
              <div className="col-12">
                <div className="glass p-3 h-100 ghost-card">
                  <div className="d-flex justify-content-between align-items-center position-relative">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{
                          borderColor: CLUSTER_COLORS.Spirit,
                          color: CLUSTER_COLORS.Spirit,
                          background: rgba(CLUSTER_COLORS.Spirit, 0.08),
                        }}
                      >
                        Spirit
                      </span>
                      <span className="sub">All sections (coming)</span>
                    </div>
                    <span className="chip corner-chip">Coming soon</span>
                  </div>
                  <div className="mt-3 two-col">
                    {spiritSectionsAll.map(name => (
                      <div className="stat-item" key={`spirit-${name}`}>
                        <div className="sub">{name}</div>
                        <div className="d-flex align-items-center gap-2" style={{minWidth:220}}>
                          <span className="pill">Lv 1</span>
                          <div className="bar" style={{width:140, height:8}}>
                            <div style={{ width: `0%`, background: CLUSTER_COLORS.Spirit }}/>
                          </div>
                          <span className="sub" style={{width:52, textAlign:'right'}}>0/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Knowledge — GHOSTED, full list */}
              <div className="col-12">
                <div className="glass p-3 h-100 ghost-card">
                  <div className="d-flex justify-content-between align-items-center position-relative">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{
                          borderColor: CLUSTER_COLORS.Knowledge,
                          color: CLUSTER_COLORS.Knowledge,
                          background: rgba(CLUSTER_COLORS.Knowledge, 0.08),
                        }}
                      >
                        Knowledge
                      </span>
                      <span className="sub">All sections (coming)</span>
                    </div>
                    <span className="chip corner-chip">Coming soon</span>
                  </div>
                  <div className="mt-3 two-col">
                    {knowledgeSectionsAll.map(name => (
                      <div className="stat-item" key={`knowledge-${name}`}>
                        <div className="sub">{name}</div>
                        <div className="d-flex align-items-center gap-2" style={{minWidth:220}}>
                          <span className="pill">Lv 1</span>
                          <div className="bar" style={{width:140, height:8}}>
                            <div style={{ width: `0%`, background: CLUSTER_COLORS.Knowledge }}/>
                          </div>
                          <span className="sub" style={{width:52, textAlign:'right'}}>0/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Achievements + Cosmetics + Quest Tendencies */}
          <div className="row g-4 mt-4">
            {/* ACHIEVEMENTS (click chips to feature) */}
            <div className="col-lg-6">
              <div className="card p-4 h-100" id="achievements">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="head">Achievements</div>
                  <div className="sub">Click chips to feature • {featured.length}/3</div>
                </div>
                <div className="ach-line mt-3">
                  {achievements.map((a, i)=>(
                    <span
                      className={`chip pin ${featured.includes(a) ? "active" : ""}`}
                      key={i}
                      title={featured.includes(a) ? "Featured • click to remove" : "Click to feature"}
                      onClick={()=>toggleFeatured(a)}
                    >
                      🏅 {a}
                    </span>
                  ))}
                </div>
                <div className="sub mt-3">Featured medals appear under your name.</div>
              </div>
            </div>

            {/* COSMETICS */}
            <div className="col-lg-4">
              <div className="card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="head">Cosmetics</div>
                  <button className="btn btn-sm btn-outline-secondary">Customize</button>
                </div>

                <div className="row g-3 mt-1">
                  {cosmetics.map((c,i)=>(
                    <div className="col-12" key={i}>
                      <div className={`slot ${c.equipped ? "badge" : ""}`} style={{borderColor: c.equipped ? "var(--accent)" : "var(--line)"}}>
                        {c.equipped ? (
                          <div className="text-center p-2">
                            <div className="name">{c.slot}: <strong>{c.equipped}</strong></div>
                            <div className="sub">{c.rarity}</div>
                          </div>
                        ) : (
                          <div className="text-center p-2 sub">Empty {c.slot}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="sub mt-2">Earn cosmetics by achievements and gates.</div>
              </div>
            </div>

            {/* QUEST TENDENCIES */}
            <div className="col-lg-2">
              <div className="card p-4 h-100">
                <div className="head">Tendencies</div>
                <div className="mt-2 d-grid gap-2">
                  <div className="glass p-2" title="Share of accepted quests completed">
                    <div className="sub">Completion</div>
                    <div className="fw-semibold">{tendencies.completionRate}%</div>
                  </div>
                  <div className="glass p-2" title="Average quests per day over last 7 days">
                    <div className="sub">Avg / Day</div>
                    <div className="fw-semibold">{tendencies.avgDaily}</div>
                  </div>
                  <div className="glass p-2" title="Rerolls used in last 7 days">
                    <div className="sub">Rerolls (7d)</div>
                    <div className="fw-semibold">{tendencies.rerolls7d}</div>
                  </div>
                  <div className="glass p-2" title="Cluster played most recently">
                    <div className="sub">Most Played</div>
                    <div className="fw-semibold" style={{color: CLUSTER_COLORS[tendencies.mostPlayed]}}>{tendencies.mostPlayed}</div>
                  </div>
                  <div className="glass p-2" title="When you most often play">
                    <div className="sub">Time</div>
                    <div className="fw-semibold">{tendencies.timeOfDay}</div>
                  </div>
                  <div className="glass p-2" title="Share of quests you pin">
                    <div className="sub">Pin Rate</div>
                    <div className="fw-semibold">{tendencies.pinRate}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Recent History</div>
              <button className="btn btn-sm btn-outline-secondary">Open Full History</button>
            </div>
            <div className="timeline mt-3">
              <div className="row g-3">
                {history.map((h, i)=>(
                  <div className="col-12" key={i}>
                    <div className="item">
                      <div className="dot" />
                      <div>
                        <div className="d-flex justify-content-between">
                          <div className="sub">{h.when}</div>
                          <div className="sub">{h.result}</div>
                        </div>
                        <div className="head mt-1" style={{fontSize:"1rem"}}>{h.what}</div>
                        {h.note && <div className="sub">{h.note}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="sub mt-3">Your completed quests and level-ups will appear here.</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
