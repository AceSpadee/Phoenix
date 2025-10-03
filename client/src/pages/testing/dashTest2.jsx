import React from "react";

// DASHBOARD WIREFRAME v9.1 — richer structure & placeholders (no app state required)
// Save as src/components/pages/DashboardWireframe.jsx
// This extends the previous wireframe with extra widgets and clearer visual density.

export default function DashTest2() {
  // placeholder data for visual rhythm only
  const themeTags = ["Deload & Skill Polish", "Shoulder Stability", "Tempo Work"];
  const microQuests = [
    { icon: "⏱️", label: "60s nasal-breathing" },
    { icon: "🧘", label: "Hip opener (90/90)" },
    { icon: "🧱", label: "Wall scap slides ×10" },
  ];
  const changes = ["+12 XP Endurance", "Strength trial revealed", "New Skill: Hollow hold"];

  return (
    <div className="container-xxl py-4 wf">
      <style>{`
        /* --- scoped wireframe helpers (doesn't affect your themes) --- */
        .wf .wf-card{border:1px dashed var(--line); border-radius:14px; background:rgba(255,255,255,.02);} 
        .wf .wf-box{border:1px dashed var(--line); border-radius:10px; min-height:56px; display:flex; align-items:center; justify-content:center; color:var(--muted)}
        .wf .wf-chip{border:1px dashed var(--line); border-radius:999px; padding:.25rem .55rem; font-size:.8rem; color:var(--muted)}
        .wf .wf-head{font-weight:600; letter-spacing:.2px}
        .wf .wf-sub{color:var(--muted); font-size:.9rem}
        .wf .wf-hr{height:1px; background:var(--line); opacity:.6}
        .wf .wf-bar{height:12px; border:1px dashed var(--line); border-radius:999px; overflow:hidden}
        .wf .wf-bar > div{height:100%; background:rgba(106,215,255,.25); border-right:2px solid var(--accent); border-radius:999px; width:60%}
        .wf .wf-heat{display:grid; grid-template-columns:repeat(7, 16px); gap:6px}
        .wf .wf-heat .cell{width:16px; height:16px; border:1px dashed var(--line); border-radius:3px; background:rgba(255,255,255,.03)}
        .wf .wf-step{display:flex; align-items:center; gap:.5rem}
        .wf .wf-step .dot{width:8px; height:8px; border-radius:50%; border:1px dashed var(--line)}
        .wf .wf-step .line{flex:1; height:1px; background:var(--line)}
        .wf .wf-grid-tiles{display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:16px}
        .wf .wf-sections{display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:12px}
        .wf .wf-footer{position:sticky; bottom:0; z-index:1}
        .wf .wf-tag{border:1px dashed var(--line); border-radius:8px; padding:.25rem .5rem; font-size:.8rem; color:var(--muted)}
        .wf .wf-banner{border:1px dashed var(--line); border-radius:12px; padding:.75rem 1rem; display:flex; align-items:center; gap:.5rem; background:rgba(106,215,255,.08)}
        .wf .wf-banner .dot{width:8px; height:8px; border-radius:50%; background:var(--accent)}
        .wf .wf-pill{border:1px dashed var(--line); border-radius:999px; padding:.2rem .6rem; font-size:.8rem; background:rgba(255,255,255,.03)}
        .wf .wf-list{display:flex; gap:.4rem; flex-wrap:wrap}
        .wf .wf-list .item{border:1px dashed var(--line); border-radius:999px; padding:.2rem .55rem; font-size:.8rem; color:var(--muted)}
        .wf .wf-micro{display:flex; gap:.5rem; overflow:auto; padding-bottom:.25rem}
        .wf .wf-micro .tile{border:1px dashed var(--line); border-radius:10px; padding:.4rem .6rem; min-width:200px; background:rgba(255,255,255,.03)}
        .wf .wf-gauge{display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px}
        .wf .wf-gauge .seg{height:14px; border:1px dashed var(--line); border-radius:999px; background:rgba(255,255,255,.03)}
        .wf .wf-gauge .seg.on{background:rgba(56,240,160,.22)}
        .wf .wf-heat-wrap{display:grid; grid-template-columns:repeat(7, 1fr); gap:6px}
        .wf .wf-heat-labels{display:grid; grid-template-columns:repeat(7, 16px); gap:6px; font-size:.7rem; color:var(--muted)}
        .wf .wf-marquee{display:flex; gap:.5rem; overflow:hidden; white-space:nowrap}
        .wf .wf-marquee > div{display:flex; gap:.5rem; animation:marquee 16s linear infinite}
        @keyframes marquee{from{transform:translateX(0)} to{transform:translateX(-50%)}}
      `}</style>

      {/* ROW: Center (8) + Right (4) */}
      <div className="row g-4">
        <div className="col-xl-8">
          {/* HERO LEVEL STRIP */}
          <div className="wf-card p-4">
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <div>
                <div className="wf-head">OVERALL LEVEL</div>
                <div className="wf-sub">Tier Name · Difficulty Locked</div>
              </div>
              <div className="text-end">
                <div className="wf-head">What changed since yesterday</div>
                <div className="wf-list mt-1">
                  {changes.map((c,i)=>(<span key={i} className="item">{c}</span>))}
                </div>
              </div>
            </div>
            <div className="wf-bar mt-3"><div /></div>
            <div className="d-flex gap-2 mt-2 flex-wrap">
              <span className="wf-chip">Hint: How to unlock next tier</span>
              <span className="wf-chip">Calisthenics / Equipment</span>
              <span className="wf-chip">Time · Focus</span>
              <button className="btn btn-sm btn-outline-secondary" disabled>Start Session</button>
            </div>
          </div>

          {/* WEEKLY THEME & FOCUS */}
          <div className="wf-banner mt-3">
            <span className="dot" />
            <span className="fw-semibold">Weekly Theme</span>
            <span className="wf-sub">Auto-derived from last week + settings</span>
            <div className="ms-auto d-flex gap-2 flex-wrap">
              {themeTags.map((t,i)=>(<span key={i} className="wf-pill">{t}</span>))}
            </div>
          </div>

          {/* MICRO-QUESTS (60–90s habits) */}
          <div className="wf-card p-3 mt-3">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Micro-Quests</div>
              <span className="wf-sub">Keep momentum on low-energy days</span>
            </div>
            <div className="wf-micro mt-2">
              {microQuests.map((q,i)=> (
                <div key={i} className="tile d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2"><span>{q.icon}</span><span>{q.label}</span></div>
                  <button className="btn btn-sm btn-outline-secondary" disabled>Do now</button>
                </div>
              ))}
            </div>
          </div>

          {/* NEXT UNLOCKS (MILESTONES) */}
          <div className="wf-card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Next Unlocks</div>
              <span className="wf-sub">Upcoming gates</span>
            </div>
            <div className="mt-3 d-flex flex-column gap-3">
              {[1,2,3].map(i => (
                <div key={i} className="wf-step">
                  <div className="dot" />
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                      <span>Milestone {i} · requirement text</span>
                      <div className="d-flex gap-2">
                        <span className="wf-pill">Trial</span>
                        <span className="wf-pill">Locked</span>
                      </div>
                    </div>
                    <div className="wf-bar mt-2"><div style={{width: i===1? '40%': i===2? '25%':'10%'}}/></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE QUESTS (TOP 3) */}
          <div className="wf-card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Active Quests</div>
              <span className="wf-sub">Auto-picked from blockers</span>
            </div>
            <div className="row g-3 mt-2">
              {["Strength","Endurance","Mobility"].map((name, idx) => (
                <div className="col-md-4" key={name}>
                  <div className="wf-box flex-column p-3" style={{minHeight:120, alignItems:'stretch'}}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="wf-sub">{name}</div>
                      <span className="wf-pill">Lvl x</span>
                    </div>
                    <div className="fw-semibold mt-1 text-truncate">Quest name placeholder</div>
                    <div className="wf-bar mt-2" style={{width:'100%'}}><div style={{width: idx===0? '60%': idx===1? '35%':'15%'}}/></div>
                    <div className="d-flex gap-2 mt-2 flex-wrap">
                      <span className="wf-tag">XP +</span>
                      <span className="wf-tag">Calisthenics</span>
                      <button className="btn btn-sm btn-outline-secondary ms-auto" disabled>Quest +</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CLUSTER PROGRESS GRID (4 tiles) */}
          <div className="wf-card p-4 mt-4">
            <div className="wf-head mb-3">Clusters</div>
            <div className="wf-grid-tiles">
              {["Body","Mind","Spirit","Knowledge"].map((c) => (
                <div key={c} className="wf-box flex-column p-3" style={{minHeight:120, alignItems:'stretch'}}>
                  <div className="d-flex justify-content-between"><div className="fw-semibold">{c}</div><span className="wf-sub">Stat · Lv</span></div>
                  <div className="wf-bar mt-2" style={{width:'100%'}}><div /></div>
                  <div className="d-flex gap-2 mt-2 flex-wrap">
                    <span className="wf-tag">Sections at cap: —</span>
                    <span className="wf-tag">Trial: —</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION MAP (selected cluster) */}
          <div className="wf-card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Sections (Selected Cluster)</div>
              <button className="btn btn-sm btn-outline-secondary" disabled>Change Cluster</button>
            </div>
            <div className="wf-sections mt-3">
              {["Strength","Endurance","Agility","Flexibility & Mobility","Balance & Stability","Health & Vitality"].map((s, i) => (
                <div key={s} className="wf-box flex-column p-3" style={{minHeight:110, alignItems:'stretch'}}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="fw-semibold text-truncate" title={s}>{s}</div>
                    <span className="wf-pill">Trial: locked</span>
                  </div>
                  <div className="wf-sub">Lv · XP</div>
                  <div className="wf-bar mt-2" style={{width:'100%'}}><div style={{width: `${15 + i*8}%`}}/></div>
                  <div className="d-flex gap-2 mt-2 flex-wrap">
                    <span className="wf-tag">Subsections: …</span>
                    <span className="wf-tag">At cap: 0</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FOOTER RIBBON */}
          <div className="mt-4">
            <div className="wf-card p-3">
              <div className="d-flex justify-content-between align-items-center">
                <div className="wf-head">Recent Achievements</div>
                <div className="wf-sub">auto-scroll</div>
              </div>
              <div className="wf-marquee mt-2">
                <div>
                  {Array.from({length:12}).map((_,i)=>(<span key={i} className="wf-chip">Achievement {i+1}</span>))}
                  {Array.from({length:12}).map((_,i)=>(<span key={"b"+i} className="wf-chip">Achievement {i+1}</span>))}
                </div>
              </div>
            </div>
            <div className="wf-card p-3 mt-3">
              <div className="d-flex justify-content-between align-items-center">
                <div className="wf-head">Streak & Consistency</div>
                <div className="wf-sub">7-day sparkline</div>
              </div>
              <div className="wf-box mt-2" style={{height:72}}>Sparkline placeholder</div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-xl-4">
          {/* Heatmap with labels */}
          <div className="wf-card p-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Training Calendar</div>
              <div className="wf-sub">Last 6–8 weeks</div>
            </div>
            <div className="wf-heat-labels mt-3">
              {["M","T","W","T","F","S","S"].map((d)=>(<div key={d} className="text-center">{d}</div>))}
            </div>
            <div className="mt-1 wf-heat">
              {Array.from({length:56}).map((_,i)=>(<div key={i} className="cell" />))}
            </div>
          </div>

          {/* Readiness Gauge */}
          <div className="wf-card p-4 mt-4">
            <div className="wf-head">Readiness / Recovery</div>
            <div className="wf-gauge mt-3">
              <div className="seg on" />
              <div className="seg on" />
              <div className="seg" />
            </div>
            <div className="wf-sub mt-2">Status: Primed · Based on recent load vs baseline</div>
          </div>

          {/* Equipment Availability */}
          <div className="wf-card p-4 mt-4">
            <div className="wf-head">Equipment Availability</div>
            <div className="d-flex gap-2 mt-2 flex-wrap">
              {['Minimal','Garage','Full'].map(p=> <span key={p} className="wf-chip">{p} preset</span>)}
            </div>
            <div className="d-flex gap-2 mt-2 flex-wrap">
              {['DB','KB','Bar','Bands','Pull-up','Rack','Bike','Tread'].map(g=> <span key={g} className="wf-tag">{g}</span>)}
            </div>
          </div>

          {/* Coach Tip */}
          <div className="wf-card p-4 mt-4">
            <div className="wf-head">Coach Tip</div>
            <div className="wf-box mt-2" style={{minHeight:64}}>One actionable cue</div>
          </div>
        </div>
      </div>
    </div>
  );
}
