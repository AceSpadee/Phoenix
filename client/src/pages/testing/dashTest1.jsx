import React from "react";

// DASHBOARD WIREFRAME (blank-slate) — focuses on layout & hierarchy only
// Drop this in src/components/pages/DashboardWireframe.jsx and render it on your Dashboard route/tab
// Nothing here is functional; it's all structural with placeholders.

export default function DashTest1() {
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
        .wf .wf-bar{height:12px; border:1px dashed var(--line); border-radius:999px}
        .wf .wf-bar > div{height:100%; background:rgba(106,215,255,.25); border-right:2px solid var(--accent); border-radius:999px; width:60%}
        .wf .wf-heat{display:grid; grid-template-columns:repeat(7, 16px); gap:6px}
        .wf .wf-heat .cell{width:16px; height:16px; border:1px dashed var(--line); border-radius:3px; background:rgba(255,255,255,.03)}
        .wf .wf-step{display:flex; align-items:center; gap:.5rem}
        .wf .wf-step .dot{width:8px; height:8px; border-radius:50%; border:1px dashed var(--line)}
        .wf .wf-step .line{flex:1; height:1px; background:var(--line)}
        .wf .wf-grid-tiles{display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:16px}
        .wf .wf-sections{display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:12px}
        .wf .wf-footer{position:sticky; bottom:0; z-index:1}
        .wf .wf-marquee{display:flex; gap:.5rem; overflow:auto; white-space:nowrap}
        .wf .wf-tag{border:1px dashed var(--line); border-radius:8px; padding:.25rem .5rem; font-size:.8rem; color:var(--muted)}
      `}</style>

      {/* ROW: Center (8) + Right (4) */}
      <div className="row g-4">
        <div className="col-xl-8">
          {/* HERO LEVEL STRIP */}
          <div className="wf-card p-4">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="wf-head">OVERALL LEVEL</div>
                <div className="wf-sub">Tier Name · Difficulty Locked</div>
              </div>
              <button className="btn btn-sm btn-outline-secondary" disabled>Start Session</button>
            </div>
            <div className="wf-bar mt-3"><div /></div>
            <div className="d-flex gap-2 mt-2 flex-wrap">
              <span className="wf-chip">Hint: How to unlock next tier</span>
              <span className="wf-chip">Calisthenics / Equipment</span>
              <span className="wf-chip">Time · Focus</span>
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
                    <div className="d-flex justify-content-between">
                      <span>Milestone {i} · requirement text</span>
                      <span className="wf-sub">progress / target</span>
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
                  <div className="wf-box flex-column p-3" style={{minHeight:120}}>
                    <div className="wf-sub">{name}</div>
                    <div className="fw-semibold mt-1">Quest name placeholder</div>
                    <div className="wf-bar mt-2" style={{width:'100%'}}><div style={{width: idx===0? '60%': idx===1? '35%':'15%'}}/></div>
                    <div className="d-flex gap-2 mt-2">
                      <span className="wf-tag">Lvl x</span>
                      <span className="wf-tag">XP +</span>
                      <button className="btn btn-sm btn-outline-secondary" disabled>Quest +</button>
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
                <div key={c} className="wf-box flex-column p-3" style={{minHeight:120}}>
                  <div className="fw-semibold">{c}</div>
                  <div className="wf-sub">Level · Stat</div>
                  <div className="wf-bar mt-2" style={{width:'100%'}}><div /></div>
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
              {["Strength","Endurance","Agility","Flexibility & Mobility","Balance & Stability","Health & Vitality"].map((s) => (
                <div key={s} className="wf-box flex-column p-3" style={{minHeight:110}}>
                  <div className="fw-semibold text-truncate" title={s}>{s}</div>
                  <div className="wf-sub">Lv · XP</div>
                  <div className="wf-bar mt-2" style={{width:'100%'}}><div /></div>
                  <div className="d-flex gap-2 mt-2 flex-wrap">
                    <span className="wf-tag">Subsections: …</span>
                    <span className="wf-tag">Trial: locked</span>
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
                {Array.from({length:10}).map((_,i)=>(<span key={i} className="wf-chip">Achievement {i+1}</span>))}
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
          {/* Heatmap */}
          <div className="wf-card p-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="wf-head">Training Calendar</div>
              <div className="wf-sub">Last 6–8 weeks</div>
            </div>
            <div className="mt-3 wf-heat">
              {Array.from({length:56}).map((_,i)=>(<div key={i} className="cell" />))}
            </div>
          </div>

          {/* Readiness */}
          <div className="wf-card p-4 mt-4">
            <div className="wf-head">Readiness / Recovery</div>
            <div className="wf-box mt-3" style={{height:80}}>Gauge placeholder</div>
            <div className="wf-sub mt-2">Reason: recent load vs. baseline</div>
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
