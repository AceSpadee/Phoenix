import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster (Bootstrap)
// Hybrid v5: Combines best bits from prior layouts
// - Tri‑panel desktop layout (Left = Command, Center = Focus, Right = Builder/History)
// - Top summary strip: Cluster level + XP and a locked Difficulty ribbon
// - Center uses TABS (Overview / Skill Tree / Workout / History)
// - Left HUD grid + Cluster + Roadblock chips + Weekly Plan + Stats
// - Right Program Settings (collapsible), Roadblocks (details toggle), Recent Sessions, Notes
// - Optional floating mini‑map HUD (toggle from navbar)
// Drop into src/App.jsx. Install Bootstrap: `npm i bootstrap`

const MAX_LEVEL = 9; // Beginner..World-Class
const TIERS = [
  "Beginner", "Novice", "Apprentice", "Skilled", "Advanced",
  "Athlete", "Semi‑Pro", "Professional", "World‑Class",
];

const SECTION_ICONS = {
  "Strength": "🛡️",
  "Endurance": "🏃",
  "Agility": "🌀",
  "Flexibility & Mobility": "🤸",
  "Balance & Stability": "⚖️",
  "Performance": "🎯",
  "Specialized Skills": "🧭",
  "Health & Vitality": "🌿",
  "Integrated Mastery / Capstone": "🏆",
};

const SKILL_SECTIONS = [
  { name: "Strength", subs: ["Upper Body", "Lower Body", "Grip", "Core", "Isometric", "Functional Strength"] },
  { name: "Endurance", subs: ["Cardio", "Hybrid Tests", "Breathing Under Stress"] },
  { name: "Agility", subs: ["Agility Under Fatigue", "Body Awareness & Proprioception", "Reactive"] },
  { name: "Flexibility & Mobility", subs: ["Joint Mobility", "Functional Mobility"] },
  { name: "Balance & Stability", subs: ["Balance Holds", "Dynamic Balance", "Body Awareness"] },
  { name: "Performance", subs: ["Sport Performance", "Jump & Landing", "Hybrid Integration"] },
  { name: "Specialized Skills", subs: ["Bodyweight Mastery", "Applied Real-World", "Heroic/Extreme Feats", "Adventure/Expeditions"] },
  { name: "Health & Vitality", subs: ["Nutrition", "Sleep & Recovery", "Body Composition", "Biomarkers", "Healing & Regeneration"] },
  { name: "Integrated Mastery / Capstone", subs: ["Hybrid Integration", "Holistic Integration", "Applied Real-World"] },
];

const KNOBS = {
  style: ["Auto", "Calisthenics", "Weights", "Hybrid"],
  time: ["Short", "Standard", "Long"],
  focus: ["Balanced", "Strength", "Endurance", "Mobility", "Balance", "Recovery"],
};

const EQUIPMENT = ["Pull‑up Bar","Rings/TRX","Resistance Bands","Dumbbells","Barbell","Kettlebell","Row/Ski/Bike"];

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;

function createInitialTree(){
  return SKILL_SECTIONS.map(s => ({
    name: s.name,
    level: 1,
    xpPct: 0,
    subs: s.subs.map(n => ({ name: n, level: 1, xp: 0 })),
  }));
}

function derive(sections){
  const nextSections = sections.map(sec => {
    const minLevel = sec.subs.reduce((m,x)=>Math.min(m,x.level), MAX_LEVEL);
    let xpCandidates = sec.subs.filter(x=>x.level===minLevel).map(x=>x.xp);
    if(xpCandidates.length===0){ xpCandidates = [100]; }
    const xpPct = Math.min(...xpCandidates);
    return { ...sec, level: minLevel, xpPct };
  });
  const clusterLevel = nextSections.reduce((m,s)=>Math.min(m,s.level), MAX_LEVEL);
  let clusterXPCandidates = nextSections.filter(s=>s.level===clusterLevel).map(s=>s.xpPct);
  if(clusterXPCandidates.length===0){ clusterXPCandidates = [100]; }
  const clusterXpPct = Math.min(...clusterXPCandidates);
  return { sections: nextSections, clusterLevel, clusterXpPct };
}

function roadblocks(tree){
  const clusterMin = tree.sections.reduce((m,s)=>Math.min(m,s.level), MAX_LEVEL);
  const blocks = [];
  tree.sections.forEach((sec, sIdx) => {
    const minL = sec.level;
    const atMin = sec.subs.filter(sub => sub.level === minL);
    const isClusterBlocker = sec.level === clusterMin;
    blocks.push({
      section: sec.name,
      isClusterBlocker,
      sectionLevel: sec.level,
      sectionXpPct: sec.xpPct,
      subs: atMin.map((sub, i) => ({...sub, sIdx, subIdx: i})),
    });
  });
  blocks.sort((a,b)=> (b.isClusterBlocker - a.isClusterBlocker) || (a.sectionLevel - b.sectionLevel) || (a.sectionXpPct - b.sectionXpPct));
  return { clusterMin, blocks };
}

export default function BodyTest9(){
  const [style, setStyle] = useState("Auto");
  const [time, setTime] = useState("Standard");
  const [focus, setFocus] = useState("Balanced");
  const [gear, setGear] = useState(()=>new Set());
  const [tree, setTree] = useState(()=>derive(createInitialTree()));
  const [toast, setToast] = useState(null);
  const [tab, setTab] = useState("Overview");
  const [showSettings, setShowSettings] = useState(true);
  const [showRoadblocks, setShowRoadblocks] = useState(true);
  const [floatingHUD, setFloatingHUD] = useState(false);

  const currentTierIndex = clamp(tree.clusterLevel-1, 0, TIERS.length-1);
  const currentTier = TIERS[currentTierIndex];
  const { clusterMin, blocks } = roadblocks(tree);

  const subStats = useMemo(()=>[
    ["Strength", Math.round(30 + tree.clusterLevel*6)],
    ["Endurance", Math.round(25 + tree.clusterLevel*5)],
    ["Mobility", Math.round(20 + tree.clusterLevel*4)],
    ["Balance", Math.round(15 + tree.clusterLevel*3)],
    ["Recovery", Math.round(22 + tree.clusterLevel*4)],
  ],[tree.clusterLevel]);

  function showToastMsg(msg){ setToast(msg); setTimeout(()=>setToast(null), 1600); }

  function gainSubXP(sIdx, subIdx, amount=rand(8,16)){
    setTree(prev => {
      const sections = prev.sections.map(s=>({ ...s, subs: s.subs.map(x=>({...x})) }));
      const sub = sections[sIdx].subs[subIdx];
      if(sub.level>=MAX_LEVEL) return prev;
      sub.xp = clamp(sub.xp + amount, 0, 100);
      if(sub.xp>=100){ sub.xp = 0; sub.level = clamp(sub.level+1, 1, MAX_LEVEL); showToastMsg(`⬆️ ${sections[sIdx].name} / ${sub.name} leveled to ${sub.level}`); }
      const next = derive(sections);
      if(next.clusterLevel>prev.clusterLevel){ showToastMsg(`🏆 Body cluster leveled to ${next.clusterLevel} (${TIERS[next.clusterLevel-1]})`); }
      return next;
    });
  }

  function toggleGear(label){ const next = new Set(gear); next.has(label)?next.delete(label):next.add(label); setGear(next); }

  function ringStyle(pct, color="#198754"){ // CSS conic ring
    return { background: `conic-gradient(${color} ${pct*3.6}deg, rgba(108,117,125,.25) 0)`, width: 56, height: 56, borderRadius: "50%", border: "1px solid #6c757d" };
  }

  // --- UI Fragments ---
  const ClusterStrip = () => (
    <div className="card bg-black border-secondary shadow-sm mb-3">
      <div className="card-body d-flex align-items-center gap-3">
        <div className="d-flex align-items-center gap-2">
          <div className="display-6 m-0">Lvl {tree.clusterLevel}</div>
          <span className="badge text-bg-info">{currentTier}</span>
        </div>
        <div className="flex-grow-1">
          <div className="progress">
            <div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${tree.clusterXpPct}%`}} />
          </div>
          <div className="d-flex justify-content-between small text-secondary mt-1">
            <span>To Lvl {Math.min(tree.clusterLevel+1, MAX_LEVEL)}</span>
            <span>{tree.clusterXpPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );

  const DifficultyRibbon = () => (
    <div className="alert alert-secondary d-flex justify-content-between align-items-center" role="alert">
      <div><strong>Difficulty</strong> (locked) — rises with cluster level</div>
      <div className="d-flex flex-wrap gap-1">
        {TIERS.map((t, idx) => (
          <button key={t} className={`btn btn-sm ${idx===currentTierIndex?"btn-success":"btn-outline-dark"}`} disabled>{t}</button>
        ))}
      </div>
    </div>
  );

  const HUDGrid = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>HUD</span>
        <span className="badge text-bg-info">{currentTier}</span>
      </div>
      <div className="card-body">
        <div className="row row-cols-3 g-3">
          {tree.sections.map((sec, idx) => (
            <div key={sec.name} className="col">
              <a href={`#sec-${idx}`} className="text-decoration-none text-light">
                <div className="d-flex flex-column align-items-center">
                  <div className="position-relative" aria-label={`${sec.name} ${sec.xpPct}%`}>
                    <div style={ringStyle(sec.xpPct)} />
                    <div className="position-absolute top-50 start-50 translate-middle bg-black rounded-circle d-grid border border-secondary" style={{width:44, height:44, placeItems:"center"}}>
                      <span title={sec.name} style={{fontSize:18}}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                    </div>
                  </div>
                  <small className="text-truncate mt-1" style={{maxWidth:84}} title={`${sec.name} • Lvl ${sec.level}`}>L{sec.level} {sec.name}</small>
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const RoadblocksChips = () => {
    const items = blocks.slice(0, 6).flatMap(b => b.subs.slice(0,2).map(sub => ({
      key: `${b.section}-${sub.name}`,
      label: `${b.section}: ${sub.name}`,
      sIdx: sub.sIdx,
      subIdx: sub.subIdx,
    })));
    return (
      <div className="card bg-black border-secondary shadow-sm">
        <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
          <span>Top Roadblocks</span>
          <span className="text-secondary">Cluster min: Lvl {clusterMin}</span>
        </div>
        <div className="card-body">
          {items.length===0 ? (
            <div className="text-secondary small">No blockers — ready to push.</div>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {items.map(b => (
                <span key={b.key} className="badge text-bg-dark border border-secondary d-flex align-items-center gap-2">
                  <span>{b.label}</span>
                  <button className="btn btn-xs btn-success" style={{padding:"0 .4rem", lineHeight:1.2}} onClick={()=>gainSubXP(b.sIdx, b.subIdx)}>Quest +</button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const WeeklyPlan = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small">Weekly Plan</div>
      <div className="card-body">
        <div className="row row-cols-7 g-2 small text-secondary">
          {"SMTWTFS".split("").map((d,i)=> (
            <div key={i} className="col"><div className="border border-secondary rounded d-grid" style={{placeItems:"center", aspectRatio:"1/1"}}>{d}</div></div>
          ))}
        </div>
      </div>
    </div>
  );

  const StatsCard = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small">Stats</div>
      <div className="card-body">
        <div className="d-flex flex-column gap-3">
          {subStats.map(([label, pct]) => (
            <div key={label}>
              <div className="d-flex justify-content-between small text-secondary"><span>{label}</span><span>{pct}%</span></div>
              <div className="progress"><div className="progress-bar bg-secondary" style={{width: `${clamp(pct,0,100)}%`}} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ProgramSettings = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Program Settings</span>
        <button className="btn btn-sm btn-outline-secondary" onClick={()=>setShowSettings(v=>!v)}>{showSettings?"Hide":"Show"}</button>
      </div>
      {showSettings && (
        <div className="card-body">
          <div className="row g-4">
            <div className="col-12 col-md-12">
              <div className="border border-secondary rounded p-3 h-100">
                <div className="small text-secondary mb-2">Style</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.style.map((s) => (
                    <button key={s} onClick={()=>setStyle(s)} className={`btn btn-sm ${s===style?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="border border-secondary rounded p-3 h-100">
                <div className="small text-secondary mb-2">Time</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.time.map((s) => (
                    <button key={s} onClick={()=>setTime(s)} className={`btn btn-sm ${s===time?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="border border-secondary rounded p-3 h-100">
                <div className="small text-secondary mb-2">Focus</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.focus.map((s) => (
                    <button key={s} onClick={()=>setFocus(s)} className={`btn btn-sm ${s===focus?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="border border-secondary rounded p-3">
                <div className="small text-secondary mb-2">Available Equipment</div>
                <div className="d-flex flex-wrap gap-2">
                  {EQUIPMENT.map((e)=>{
                    const active = gear.has(e);
                    return (
                      <button key={e} onClick={()=>toggleGear(e)} className={`btn btn-sm ${active?"btn-success":"btn-outline-secondary"}`}>{e}</button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const RecentsCard = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small">Recent Sessions</div>
      <div className="card-body">
        <div className="d-flex flex-column gap-2">
          {[1,2,3].map((i) => (
            <div key={i} className="border border-secondary rounded p-2">
              <div className="d-flex justify-content-between small text-secondary">
                <span>Day {i} · Tier {i===1?"Beginner":i===2?"Novice":"Apprentice"}</span>
                <span>~{35 + i*3} min</span>
              </div>
              <div className="progress mt-2"><div className="progress-bar bg-secondary" style={{width: `${40 + i*15}%`}} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const NotesCard = () => (
    <div className="card bg-black border-secondary shadow-sm">
      <div className="card-header border-secondary text-secondary small">Notes</div>
      <div className="card-body"><textarea className="form-control bg-black text-light border-secondary" rows={5} placeholder="Add post‑session notes here…" /></div>
    </div>
  );

  const WorkoutGrid = () => (
    <div className="card bg-black border-secondary shadow-sm" id="workout">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Today’s Workout</span>
        <span className="text-secondary">(will use tier + style + equipment)</span>
      </div>
      <div className="card-body">
        <div className="row g-3">
          {["Warm‑up","Primary","Secondary","Support","Finisher","Cooldown"].map((title, idx) => (
            <div key={idx} className="col-12 col-md-6">
              <div className="p-3 rounded border border-2 border-secondary" style={{borderStyle:"dashed"}}>
                <div className="small fw-semibold">{title}</div>
                <div className="small text-secondary">Quest placeholders</div>
                <div className="progress mt-2"><div className="progress-bar bg-info" style={{width:`${30+idx*8}%`}} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SkillTreeGrid = () => (
    <div className="card bg-black border-secondary shadow-sm" id="skilltree">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Body Skill Tree</span>
        <span className="text-secondary">Section lvl = min(sub-lvls) • Cluster lvl = min(sections)</span>
      </div>
      <div className="card-body">
        <div className="row g-4">
          {tree.sections.map((sec, sIdx) => (
            <div key={sec.name} className="col-12 col-md-6 col-xxl-4">
              <div className="border border-secondary rounded p-3 h-100" id={`sec-${sIdx}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fs-5" title={sec.name}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                    <div className="fw-semibold small">{sec.name}</div>
                  </div>
                  <span className="badge text-bg-warning">Lvl {sec.level}</span>
                </div>
                <div className="progress mt-2"><div className="progress-bar progress-bar-striped progress-bar-animated bg-warning" style={{width: `${sec.xpPct}%`}} /></div>
                <div className="d-flex justify-content-between small text-secondary"><span>Next Lvl Gate</span><span>{sec.xpPct}%</span></div>

                <div className="d-flex flex-column gap-2 mt-3">
                  {sec.subs.map((sub, i) => (
                    <div key={sub.name} className="border border-secondary rounded p-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <span className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary">🎮</span>
                          <span className="text-truncate" title={sub.name}>{sub.name}</span>
                        </div>
                        <span className="badge text-bg-dark">Lvl {sub.level}</span>
                      </div>
                      <div className="progress mt-2"><div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${sub.xp}%`}} /></div>
                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <small className="text-secondary">{sub.xp}% to next</small>
                        <div className="btn-group btn-group-sm"><button className="btn btn-outline-secondary" onClick={()=>gainSubXP(sIdx, i, 8)}>+8 XP</button><button className="btn btn-outline-success" onClick={()=>gainSubXP(sIdx, i, 14)}>+14 XP</button><button className="btn btn-success" onClick={()=>gainSubXP(sIdx, i)}>Quest +</button></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="row g-2 mt-3 small text-secondary">
                  {["Bronze","Silver","Gold"].map((tier, idx) => {
                    const threshold = (idx+1)*3; const unlocked = sec.level >= threshold;
                    return (
                      <div key={tier} className="col-4">
                        <div className={`rounded border border-2 ${unlocked?"border-success":"border-secondary"}`} style={{borderStyle:"dashed", height:40}}>
                          <div className="d-flex justify-content-center align-items-center h-100">{unlocked ? (idx===0?"🥉":idx===1?"🥈":"🥇") : "—"}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // --- Render ---
  return (
    <div className="bg-dark text-light min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div className="container-xxl">
          <div className="d-flex align-items-center gap-2">
            <div className="d-grid place-items-center border border-secondary rounded-3" style={{width:36,height:36,fontSize:12}}>SL</div>
            <span className="fs-5 fw-semibold">Solo Leveling</span>
          </div>
          <div className="d-none d-md-flex align-items-center gap-2">
            <button className="btn btn-sm btn-outline-secondary" onClick={()=>setFloatingHUD(v=>!v)}>{floatingHUD?"Hide HUD":"Show HUD"}</button>
            <span className="small text-secondary">Hybrid v5</span>
          </div>
        </div>
      </nav>

      {/* Top summary */}
      <div className="container-xxl py-3">
        <ClusterStrip />
        <DifficultyRibbon />
      </div>

      {/* Main tri‑panel */}
      <div className="container-xxl pb-4">
        <div className="row g-4 align-items-start">
          {/* LEFT */}
          <div className="col-xl-3">
            <div className="position-sticky" style={{top: 88}}>
              <HUDGrid />
              <div className="mt-4"><RoadblocksChips /></div>
              <div className="mt-4"><WeeklyPlan /></div>
              <div className="mt-4"><StatsCard /></div>
            </div>
          </div>

          {/* CENTER */}
          <div className="col-xl-6">
            <ul className="nav nav-tabs">
              {["Overview","Skill Tree","Workout","History"].map(name => (
                <li className="nav-item" key={name}>
                  <button className={`nav-link ${tab===name?"active":""}`} onClick={()=>setTab(name)}>{name}</button>
                </li>
              ))}
            </ul>
            <div className="pt-3 d-flex flex-column gap-4">
              {tab==="Overview" && (
                <>
                  <RoadblocksChips />
                  <WorkoutGrid />
                </>
              )}
              {tab==="Skill Tree" && (<SkillTreeGrid />)}
              {tab==="Workout" && (<WorkoutGrid />)}
              {tab==="History" && (
                <div className="row g-4">
                  <div className="col-lg-7"><RecentsCard /></div>
                  <div className="col-lg-5"><NotesCard /></div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="col-xl-3">
            <div className="position-sticky" style={{top: 88}}>
              <ProgramSettings />

              {showRoadblocks && (
                <div className="card bg-black border-secondary shadow-sm mt-4">
                  <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
                    <span>Roadblocks (Details)</span>
                    <span className="text-secondary">Cluster min: Lvl {clusterMin}</span>
                  </div>
                  <div className="card-body small">
                    {blocks.map((b) => (
                      <div key={b.section} className="mb-3">
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-2">
                            <span className="fs-6">{SECTION_ICONS[b.section] || "🔸"}</span>
                            <strong>{b.section}</strong>
                            {b.isClusterBlocker && <span className="badge text-bg-danger">Cluster Blocker</span>}
                          </div>
                          <span className="badge text-bg-dark">Lvl {b.sectionLevel}</span>
                        </div>
                        <div className="progress mt-1 mb-2"><div className={`progress-bar ${b.isClusterBlocker?"bg-danger":"bg-warning"}`} style={{width:`${b.sectionXpPct}%`}} /></div>
                        <ul className="list-unstyled ms-1 mb-0">
                          {b.subs.map((sub) => (
                            <li key={sub.name} className="d-flex align-items-center justify-content-between border border-secondary rounded p-1 mb-1">
                              <span className="text-truncate" title={`${sub.name}`}>{sub.name}</span>
                              <div className="d-flex align-items-center gap-2">
                                <span className="badge text-bg-secondary">Lvl {sub.level}</span>
                                <div className="progress" style={{width: 80}}><div className="progress-bar bg-success" style={{width: `${sub.xp}%`}} /></div>
                                <button className="btn btn-sm btn-success" onClick={()=>gainSubXP(sub.sIdx, sub.subIdx)}>Quest +</button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-end mt-2">
                <button className="btn btn-sm btn-outline-secondary" onClick={()=>setShowRoadblocks(v=>!v)}>{showRoadblocks?"Hide Details":"Show Details"}</button>
              </div>

              <div className="mt-4"><RecentsCard /></div>
              <div className="mt-4"><NotesCard /></div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating mini‑map HUD */}
      {floatingHUD && (
        <div style={{position:"fixed", right:16, bottom:16, zIndex:1050}}>
          <div className="bg-black border border-secondary rounded-3 p-3 shadow" style={{width: 280}}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-secondary">Mini‑map</span>
              <span className="badge text-bg-info">Tier {currentTier}</span>
            </div>
            <div className="row row-cols-3 g-2">
              {tree.sections.map((sec, idx) => (
                <div key={sec.name} className="col">
                  <a href={`#sec-${idx}`} className="text-decoration-none text-light">
                    <div className="d-flex flex-column align-items-center">
                      <div className="position-relative" aria-label={`${sec.name} ${sec.xpPct}%`}>
                        <div style={ringStyle(sec.xpPct)} />
                        <div className="position-absolute top-50 start-50 translate-middle bg-black rounded-circle d-grid border border-secondary" style={{width:44, height:44, placeItems:"center"}}>
                          <span title={sec.name} style={{fontSize:18}}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                        </div>
                      </div>
                      <small className="text-truncate mt-1" style={{maxWidth:84}} title={`${sec.name} • Lvl ${sec.level}`}>L{sec.level} {sec.name}</small>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed", top:16, right:16, zIndex:1100}}>
          <div className="border border-success rounded bg-black px-3 py-2 small shadow">
            <strong>Level Up!</strong> <span className="text-success ms-1">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
